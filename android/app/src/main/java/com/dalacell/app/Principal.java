package com.dalacell.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.IntentFilter;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Message;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * DALACELL — muestra el programa web a pantalla completa, sin barra de dirección.
 * © 2026 Bryan Hernández Chaves · DALACELL. Todos los derechos reservados.
 */
public class Principal extends Activity {
    private static final String SITIO = "tiendadalacell.github.io";
    private static final int ELEGIR_ARCHIVO = 41;

    private FrameLayout raiz;
    private WebView web;
    private final List<WebView> ventanas = new ArrayList<>();
    private ValueCallback<Uri[]> esperaArchivo;

    /* 📍 Ubicación: para el botón "Enviar mi ubicación" de la tienda y para la entrega en vivo del mensajero. */
    private static final int PERM_UBI = 52;
    private GeolocationPermissions.Callback geoCb;
    private String geoOrigen;
    private Intent pendRastreo;
    private boolean ubiNegada = false;
    private boolean pidioAvisos = false;

    private boolean tieneUbi() {
        if (Build.VERSION.SDK_INT < 23) return true;
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void pedirUbi(boolean conAviso) {
        if (Build.VERSION.SDK_INT < 23) return;
        List<String> l = new ArrayList<>();
        l.add(Manifest.permission.ACCESS_FINE_LOCATION);
        l.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        if (conAviso && Build.VERSION.SDK_INT >= 33) l.add(Manifest.permission.POST_NOTIFICATIONS);
        requestPermissions(l.toArray(new String[0]), PERM_UBI);
    }

    private void iniciarServicio(Intent i) {
        try {
            if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i);
        } catch (Exception e) { aviso("No se pudo compartir la ubicación"); }
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] r) {
        super.onRequestPermissionsResult(req, p, r);
        if (req == PERM_LLAM) { llamPaso(true); return; }
        if (req != PERM_UBI) return;
        boolean ok = tieneUbi();
        if (!ok) ubiNegada = true;
        if (geoCb != null) { geoCb.invoke(geoOrigen, ok, false); geoCb = null; }
        if (pendRastreo != null) {
            if (ok) iniciarServicio(pendRastreo);
            else aviso("Sin permiso de ubicación: el cliente no lo va a ver en el mapa");
            pendRastreo = null;
        }
    }

    /* 📞 Llamadas del equipo (solo en DALACELL STORE y Equipo DALACELL) */
    private static final int PERM_LLAM = 54;

    private boolean conLlamadas() { String p = getPackageName(); return p.equals("com.dalacell.tienda") || p.equals("com.dalacell.equipo"); }

    private boolean tieneP(String p) { return Build.VERSION.SDK_INT < 23 || checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private boolean sinAhorro() { return Build.VERSION.SDK_INT < 23 || ((android.os.PowerManager) getSystemService(POWER_SERVICE)).isIgnoringBatteryOptimizations(getPackageName()); }

    private boolean avisosOn() {
        android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        return Build.VERSION.SDK_INT < 24 || nm.areNotificationsEnabled();
    }

    private boolean pantallaOn() { return Build.VERSION.SDK_INT < 34 || ((android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE)).canUseFullScreenIntent(); }

    /** Pide lo que falta para que timbre con la app cerrada: permisos, batería y pantalla bloqueada. */
    @SuppressLint("BatteryLife")
    private void llamPaso(boolean yaPidio) {
        try {
            List<String> l = new ArrayList<>();
            if (!tieneP(Manifest.permission.RECORD_AUDIO)) l.add(Manifest.permission.RECORD_AUDIO);
            if (Build.VERSION.SDK_INT >= 33 && !tieneP(Manifest.permission.POST_NOTIFICATIONS)) l.add(Manifest.permission.POST_NOTIFICATIONS);
            if (!l.isEmpty() && !yaPidio) {
                if (!tieneP(Manifest.permission.CAMERA)) l.add(Manifest.permission.CAMERA);
                requestPermissions(l.toArray(new String[0]), PERM_LLAM);
                return;
            }
            Uri yo = Uri.parse("package:" + getPackageName());
            if (!l.isEmpty() || !avisosOn()) {
                aviso("Entre a Permisos y active Micrófono y Notificaciones");
                startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, yo));
            } else if (!sinAhorro()) startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, yo));
            else if (!pantallaOn()) startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, yo));
            else aviso("✅ Listo: las llamadas timbran con la app cerrada");
            Timbre.encender(this);
        } catch (Exception e) { aviso("No se pudo abrir el permiso"); }
    }

    /** Código que se mete en cada página: descargas de archivos e impresión. */
    private static final String JS =
        "(function(){if(window.__dlx)return;window.__dlx=1;" +
        "var rv=URL.revokeObjectURL;URL.revokeObjectURL=function(u){setTimeout(function(){rv.call(URL,u)},120000)};" +
        "function env(h,n){fetch(h).then(function(r){return r.blob()}).then(function(b){var fr=new FileReader();" +
        "fr.onload=function(){DalacellApp.guardar(fr.result,n||'archivo',b.type||'')};fr.readAsDataURL(b)})" +
        ".catch(function(){DalacellApp.aviso('No se pudo descargar el archivo')})}" +
        "function es(a){return a&&a.hasAttribute&&a.hasAttribute('download')&&/^(blob:|data:)/.test(a.href)}" +
        "document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a'):null;" +
        "if(es(a)){e.preventDefault();e.stopPropagation();env(a.href,a.getAttribute('download'))}},true);" +
        "var oc=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){" +
        "if(es(this)){env(this.href,this.getAttribute('download'));return}return oc.apply(this,arguments)};" +
        "window.print=function(){DalacellApp.imprimir()};" +
        "var wo=window.open;window.open=function(){var w=wo.apply(window,arguments);" +
        "if(w){var f=function(){try{w.print=function(){DalacellApp.imprimir()}}catch(_){}};f();[0,60,150,250,600,1200].forEach(function(t){setTimeout(f,t)})}return w};})();";

    @SuppressLint("SetJavaScriptEnabled")
    private WebView nuevaWeb() {
        WebView w = new WebView(this);
        w.setBackgroundColor(Color.parseColor("#07040D"));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(true);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setAllowFileAccess(false);
        int vc = 0; try { vc = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { }
        s.setUserAgentString(s.getUserAgentString() + " DalacellApp/1 (" + getPackageName() + ") DlxVer/" + vc);
        CookieManager.getInstance().setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= 21) CookieManager.getInstance().setAcceptThirdPartyCookies(w, true);
        w.addJavascriptInterface(new Puente(w), "DalacellApp");
        w.setWebViewClient(new Cliente());
        w.setWebChromeClient(new Cromo());
        w.setDownloadListener((url, ua, disp, mime, largo) -> {
            if (url.startsWith("blob:") || url.startsWith("data:")) {
                String n = URLUtil.guessFileName(url, disp, mime);
                w.evaluateJavascript("fetch('" + url.replace("'", "\\'") + "').then(function(r){return r.blob()}).then(function(b){var fr=new FileReader();fr.onload=function(){DalacellApp.guardar(fr.result,'" + n.replace("'", "") + "',b.type||'')};fr.readAsDataURL(b)})", null);
            } else {
                try {
                    DownloadManager.Request r = new DownloadManager.Request(Uri.parse(url));
                    String n = URLUtil.guessFileName(url, disp, mime);
                    r.setMimeType(mime);
                    r.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    r.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, n);
                    long id = ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).enqueue(r);
                    if (n.toLowerCase().endsWith(".apk")) { apkDescarga = id; aviso("Descargando la actualización…"); }
                    else aviso("Descargando " + n);
                } catch (Exception e) { abrirFuera(url); }
            }
        });
        return w;
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        raiz = new FrameLayout(this);
        raiz.setBackgroundColor(Color.parseColor("#07040D"));
        web = nuevaWeb();
        raiz.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(raiz);
        if (!Permiso.aplica(this)) { conPermiso = true; if (b != null) web.restoreState(b); else web.loadUrl(getString(R.string.launch_url)); }
        else if (Permiso.vigente(this)) { conPermiso = true; if (b != null) web.restoreState(b); else web.loadUrl(getString(R.string.launch_url)); }
        else mostrarEspera("revisando");
        if (conPermiso && conLlamadas()) Timbre.encender(this);
        try {
            IntentFilter f = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
            if (Build.VERSION.SDK_INT >= 33) registerReceiver(listo, f, Context.RECEIVER_EXPORTED); else registerReceiver(listo, f);
        } catch (Exception e) { }
    }

    /* 📱 Permiso por aparato: sin permiso solo se ve la pantalla con el código */
    private boolean conPermiso = false, revisando = false, pausada = false;
    private long ultRev = 0, ultLat = 0;
    private android.widget.ScrollView espera;
    private android.widget.TextView esT, esD, esE;
    private android.widget.LinearLayout esI;
    private int vueltas = 0;
    private final android.os.Handler reloj = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable tic = new Runnable() {
        @Override public void run() {
            revisarPermiso(false);
            /* esperando: cada 6 s los primeros 3 minutos (mientras se escanea), después cada 72 s */
            reloj.postDelayed(this, conPermiso ? 600000 : vueltas++ < 30 ? 6000 : 72000);
        }
    };

    private void revisarPermiso(boolean aMano) {
        if (!Permiso.aplica(this) || revisando) return;
        revisando = true; ultRev = System.currentTimeMillis();
        if (aMano && esE != null) esE.setText("Revisando…");
        final Context c = getApplicationContext();
        new Thread(() -> {
            final String r = Permiso.revisar(c);
            final boolean ok = r.equals("permiso");
            if (System.currentTimeMillis() - ultLat > 60000) { ultLat = System.currentTimeMillis(); Permiso.latido(c, ok); }
            runOnUiThread(() -> {
                revisando = false;
                if (Permiso.sinRed) { ultRev = 0; if (!pausada && conPermiso) { reloj.removeCallbacks(tic); reloj.postDelayed(tic, 60000); } }
                if (isFinishing()) return;
                if (ok && !conPermiso) {
                    conPermiso = true;
                    if (espera != null) { raiz.removeView(espera); espera = null; }
                    web.clearHistory(); web.loadUrl(getString(R.string.launch_url));
                    if (conLlamadas()) Timbre.encender(this);
                } else if (!ok) {
                    if (conPermiso) {
                        conPermiso = false;
                        while (!ventanas.isEmpty()) cerrarVentana(ventanas.get(ventanas.size() - 1));
                        web.loadUrl("about:blank");
                    }
                    mostrarEspera(r);
                    if (aMano && Permiso.sinRed) esE.setText("Todavía no hay internet.");
                }
            });
        }).start();
    }

    private int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }

    private android.widget.TextView texto(String t, int tam, int color, boolean fuerte) {
        android.widget.TextView v = new android.widget.TextView(this);
        v.setText(t); v.setTextSize(tam); v.setTextColor(color); v.setGravity(android.view.Gravity.CENTER);
        if (fuerte) v.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        v.setPadding(0, dp(6), 0, dp(6));
        return v;
    }

    private void boton(android.widget.LinearLayout l, String t, boolean lleno, Runnable r) {
        android.widget.Button b = new android.widget.Button(this);
        b.setText(t); b.setAllCaps(false); b.setTextSize(17); b.setTextColor(Color.WHITE);
        android.graphics.drawable.GradientDrawable f = new android.graphics.drawable.GradientDrawable();
        f.setCornerRadius(dp(14)); f.setColor(lleno ? Color.parseColor("#7C3AED") : Color.TRANSPARENT); f.setStroke(dp(1), Color.parseColor("#7C3AED"));
        b.setBackground(f); b.setOnClickListener(v -> r.run());
        android.widget.LinearLayout.LayoutParams p = new android.widget.LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(54));
        p.topMargin = dp(10); l.addView(b, p);
    }

    /** Solo abre el Panel con el código puesto: el permiso lo da el dueño adentro. */
    private String enlace() {
        String n = Permiso.modelo();
        return "https://" + SITIO + "/panel.html?compu=" + Permiso.codigo(this) + "&n=" + Uri.encode(n.length() > 24 ? n.substring(0, 24) : n) + "&a=" + getPackageName();
    }

    private String pedido() {
        return "Hola, pido permiso para usar " + getString(R.string.app_name) + " en este celular.\nCódigo: " + Permiso.codigo(this) + "\nCelular: " + Permiso.modelo()
            + "\n\nPara autorizarlo, toque aquí:\n" + enlace();
    }

    private android.graphics.Bitmap qr(String t) throws Exception {
        java.util.Map<com.google.zxing.EncodeHintType, Object> o = new java.util.EnumMap<>(com.google.zxing.EncodeHintType.class);
        o.put(com.google.zxing.EncodeHintType.MARGIN, 3);
        com.google.zxing.common.BitMatrix m = new com.google.zxing.qrcode.QRCodeWriter().encode(t, com.google.zxing.BarcodeFormat.QR_CODE, 0, 0, o);
        int n = m.getWidth(), e = 12;
        int[] px = new int[n * e * n * e];
        for (int y = 0; y < n * e; y++) for (int x = 0; x < n * e; x++) px[y * n * e + x] = m.get(x / e, y / e) ? Color.BLACK : Color.WHITE;
        return android.graphics.Bitmap.createBitmap(px, n * e, n * e, android.graphics.Bitmap.Config.ARGB_8888);
    }

    private android.view.View esQr;

    private void mostrarEspera(String m) {
        if (espera == null) {
            android.widget.LinearLayout l = new android.widget.LinearLayout(this);
            l.setOrientation(android.widget.LinearLayout.VERTICAL); l.setGravity(android.view.Gravity.CENTER); l.setPadding(dp(24), dp(20), dp(24), dp(24));
            android.widget.LinearLayout t = new android.widget.LinearLayout(this);
            t.setGravity(android.view.Gravity.CENTER);
            android.widget.ImageView i = new android.widget.ImageView(this);
            i.setImageDrawable(getApplicationInfo().loadIcon(getPackageManager()));
            t.addView(i, new android.widget.LinearLayout.LayoutParams(dp(40), dp(40)));
            android.widget.TextView nom = texto(getString(R.string.app_name), 16, Color.parseColor("#C3B9D6"), true); nom.setPadding(dp(10), 0, 0, 0);
            t.addView(nom); l.addView(t);
            l.addView(esT = texto("", 25, Color.WHITE, true));
            l.addView(esD = texto("", 16, Color.parseColor("#C3B9D6"), false));
            android.widget.LinearLayout q = new android.widget.LinearLayout(this);
            q.setOrientation(android.widget.LinearLayout.VERTICAL); q.setGravity(android.view.Gravity.CENTER_HORIZONTAL);
            try {
                android.widget.ImageView c = new android.widget.ImageView(this);
                android.graphics.drawable.BitmapDrawable d = new android.graphics.drawable.BitmapDrawable(getResources(), qr(enlace())); d.setFilterBitmap(false);
                c.setImageDrawable(d); c.setContentDescription("Código QR para autorizar este celular");
                android.graphics.drawable.GradientDrawable f = new android.graphics.drawable.GradientDrawable(); f.setCornerRadius(dp(18)); f.setColor(Color.WHITE);
                c.setBackground(f); c.setPadding(dp(8), dp(8), dp(8), dp(8));
                android.widget.LinearLayout.LayoutParams p = new android.widget.LinearLayout.LayoutParams(dp(230), dp(230)); p.topMargin = dp(8); q.addView(c, p);
            } catch (Exception e) { }
            android.widget.TextView c = texto("Código " + Permiso.codigo(this), 16, Color.parseColor("#C3B9D6"), false); c.setTextIsSelectable(true); q.addView(c);
            boton(q, "Enviar el enlace por WhatsApp", true, () -> abrirFuera("https://wa.me/50670477013?text=" + Uri.encode(pedido())));
            boton(q, "Enviarlo por correo", false, () -> abrirFuera("mailto:brianyzaack@gmail.com?subject=" + Uri.encode("DALACELL STORE · Permiso para " + getString(R.string.app_name)) + "&body=" + Uri.encode(pedido())));
            boton(q, "Soy el dueño: autorizar aquí", false, () -> abrirFuera(enlace()));
            l.addView(esQr = q, new android.widget.LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            esI = new android.widget.LinearLayout(this); esI.setOrientation(android.widget.LinearLayout.VERTICAL);
            boton(esI, "Intentar de nuevo", true, () -> revisarPermiso(true));
            l.addView(esI, new android.widget.LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            l.addView(esE = texto("", 15, Color.parseColor("#FDE68A"), false));
            esE.setAccessibilityLiveRegion(View.ACCESSIBILITY_LIVE_REGION_POLITE);
            espera = new android.widget.ScrollView(this);
            espera.setFillViewport(true); espera.setBackgroundColor(Color.parseColor("#0D0B14")); espera.setClickable(true);
            espera.addView(l, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
            raiz.addView(espera, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }
        boolean red = m.equals("vencido") || m.equals("sin-internet"), rev = m.equals("revisando");
        String t = "Escanee para entrar", d = "Desde el celular del dueño, apunte la cámara a este código y toque Autorizar.";
        if (rev) { t = "Abriendo…"; d = "Un momento."; }
        else if (m.equals("quitado")) d = "A este celular se le quitó el permiso. Lo que tenía guardado no se borró.";
        else if (m.equals("vencido")) { t = "Conecte el internet para seguir"; d = "Lleva más de 15 días sin internet. Al volver, la app abre sola."; }
        else if (m.equals("sin-internet")) { t = "No hay internet"; d = "Al volver el internet, la app abre sola."; }
        esT.setText(t); esD.setText(d);
        esQr.setVisibility(red || rev ? View.GONE : View.VISIBLE); esI.setVisibility(red ? View.VISIBLE : View.GONE);
        if (!red) esE.setText("");
    }

    @Override
    protected void onResume() {
        super.onResume(); pausada = false; vueltas = 0;
        if (!Permiso.aplica(this)) return;
        reloj.removeCallbacks(tic);
        long falta = conPermiso ? 600000 - (System.currentTimeMillis() - ultRev) : 0;
        reloj.postDelayed(tic, Math.max(0, falta));
    }

    /** Actualización: cuando termina de bajar la APK nueva, se abre el instalador. */
    private long apkDescarga = -1;
    private final BroadcastReceiver listo = new BroadcastReceiver() {
        @Override
        public void onReceive(Context c, Intent i) {
            long id = i.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
            if (id == -1 || id != apkDescarga) return;
            try {
                Uri u = ((DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE)).getUriForDownloadedFile(id);
                if (u == null) return;
                Intent v = new Intent(Intent.ACTION_VIEW);
                v.setDataAndType(u, "application/vnd.android.package-archive");
                v.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(v);
            } catch (Exception e) { aviso("Abra la descarga para instalar la actualización"); }
        }
    };

    @Override
    protected void onDestroy() {
        try { unregisterReceiver(listo); } catch (Exception e) { }
        super.onDestroy();
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        if (conPermiso) web.saveState(b);
    }

    @Override
    public void onBackPressed() {
        if (!conPermiso) { super.onBackPressed(); return; }
        if (!ventanas.isEmpty()) { cerrarVentana(ventanas.get(ventanas.size() - 1)); return; }
        if (web.canGoBack()) { web.goBack(); return; }
        super.onBackPressed();
    }

    @Override
    protected void onPause() { super.onPause(); pausada = true; reloj.removeCallbacks(tic); CookieManager.getInstance().flush(); }

    private void cerrarVentana(WebView w) {
        ventanas.remove(w);
        raiz.removeView(w);
        w.destroy();
    }

    private boolean esNuestro(Uri u) {
        String sc = u.getScheme();
        return ("https".equals(sc) || "http".equals(sc)) && SITIO.equalsIgnoreCase(u.getHost());
    }

    /** En la app de clientes solo se abren las páginas de la tienda. */
    private boolean permitida(Uri u) {
        String lista = getString(R.string.permitidas);
        if (lista.isEmpty()) return true;
        String p = u.getPath();
        if (p == null || p.equals("/") || p.isEmpty()) return true;
        String pag = p.substring(p.lastIndexOf('/') + 1);
        if (pag.isEmpty()) return true;
        for (String x : lista.split(",")) if (x.trim().equalsIgnoreCase(pag)) return true;
        return !pag.endsWith(".html");
    }

    private boolean esWeb(Uri u) {
        String sc = u.getScheme();
        return "about".equals(sc) || "blob".equals(sc) || "data".equals(sc) || "javascript".equals(sc);
    }

    private void abrirFuera(String url) {
        try {
            Intent i;
            if (url.startsWith("intent:")) {
                i = Intent.parseUri(url, Intent.URI_INTENT_SCHEME);
                i.addCategory(Intent.CATEGORY_BROWSABLE);
                i.setComponent(null);
                try { startActivity(i); return; }
                catch (ActivityNotFoundException e) {
                    String f = i.getStringExtra("browser_fallback_url");
                    if (f != null) { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(f))); return; }
                    String p = i.getPackage();
                    if (p != null) startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + p)));
                    return;
                }
            }
            i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            startActivity(i);
        } catch (Exception e) {
            aviso("No hay una aplicación para abrir esto");
        }
    }

    /** Cierra la app de verdad: la saca de la pantalla, la quita de recientes y apaga el proceso. */
    private void cerrarTodo() {
        try { CookieManager.getInstance().flush(); } catch (Exception ignored) { }
        try { web.stopLoading(); web.loadUrl("about:blank"); } catch (Exception ignored) { }
        moveTaskToBack(true);
        if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask(); else finishAffinity();
        if (conLlamadas() && Timbre.activo(this)) return; // sigue pendiente de las llamadas
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            android.os.Process.killProcess(android.os.Process.myPid());
            System.exit(0);
        }, 400);
    }

    private void aviso(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    private class Cliente extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return decidir(v, r.getUrl());
        }

        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView v, String url) {
            return decidir(v, Uri.parse(url));
        }

        private boolean decidir(WebView v, Uri u) {
            if (esNuestro(u) && !permitida(u)) { v.loadUrl(getString(R.string.launch_url)); return true; }
            if (esNuestro(u) || esWeb(u)) return false;
            abrirFuera(u.toString());
            // Si era una ventana nueva que solo iba para afuera (WhatsApp, correo…), se cierra sola.
            if (v != web && ventanas.contains(v)) {
                String actual = v.getUrl();
                if (actual == null || actual.startsWith("about:")) cerrarVentana(v);
            }
            return true;
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            v.evaluateJavascript(JS, null);
        }
    }

    private class Cromo extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView v, int p) {
            if (p > 30) v.evaluateJavascript(JS, null);
        }

        @Override
        public boolean onCreateWindow(WebView v, boolean dialogo, boolean gesto, Message msg) {
            WebView w = nuevaWeb();
            ventanas.add(w);
            raiz.addView(w, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            WebView.WebViewTransport t = (WebView.WebViewTransport) msg.obj;
            t.setWebView(w);
            msg.sendToTarget();
            return true;
        }

        @Override
        public void onCloseWindow(WebView w) {
            if (w == web) return;
            if (ventanas.contains(w)) cerrarVentana(w);
        }

        @Override
        public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
            Uri u = Uri.parse(origin);
            if (!SITIO.equalsIgnoreCase(u.getHost())) { cb.invoke(origin, false, false); return; }
            if (tieneUbi()) { cb.invoke(origin, true, false); return; }
            if (geoCb != null) geoCb.invoke(geoOrigen, false, false);
            geoCb = cb;
            geoOrigen = origin;
            pedirUbi(false);
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (esperaArchivo != null) esperaArchivo.onReceiveValue(null);
            esperaArchivo = cb;
            boolean soloFotos = true;
            for (String a : p.getAcceptTypes()) {
                if (a == null || a.isEmpty()) continue;
                if (!a.startsWith("image/")) soloFotos = false;
            }
            boolean vacio = true;
            for (String a : p.getAcceptTypes()) if (a != null && !a.isEmpty()) vacio = false;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(soloFotos && !vacio ? "image/*" : "*/*");
            if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
            try {
                startActivityForResult(Intent.createChooser(i, "Elegir archivo"), ELEGIR_ARCHIVO);
            } catch (Exception e) {
                esperaArchivo = null;
                cb.onReceiveValue(null);
                return false;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != ELEGIR_ARCHIVO || esperaArchivo == null) return;
        Uri[] r = null;
        if (res == RESULT_OK && data != null) {
            if (data.getClipData() != null) {
                int n = data.getClipData().getItemCount();
                r = new Uri[n];
                for (int k = 0; k < n; k++) r[k] = data.getClipData().getItemAt(k).getUri();
            } else if (data.getData() != null) {
                r = new Uri[]{data.getData()};
            }
        }
        esperaArchivo.onReceiveValue(r);
        esperaArchivo = null;
    }

    /** Lo que la página puede pedirle a la app. */
    private class Puente {
        private final WebView w;
        Puente(WebView w) { this.w = w; }

        @JavascriptInterface
        public void salir() {
            runOnUiThread(() -> {
                cerrarTodo();
            });
        }

        /** Manda la foto del producto y el texto directo al chat de WhatsApp del proveedor. */
        @JavascriptInterface
        public void compartirWa(String imgUrl, String texto, String tel) {
            final String num = tel == null ? "" : tel.replaceAll("\\D", "");
            new Thread(() -> {
                Uri uri = null;
                try {
                    if (imgUrl != null && !imgUrl.isEmpty() && Build.VERSION.SDK_INT >= 29) {
                        java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(imgUrl).openConnection();
                        c.setConnectTimeout(15000); c.setReadTimeout(20000);
                        try (java.io.InputStream in = c.getInputStream()) {
                            ContentValues cv = new ContentValues();
                            cv.put(MediaStore.Images.Media.DISPLAY_NAME, "dalacell-" + System.currentTimeMillis() + ".jpg");
                            cv.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                            cv.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/DALACELL");
                            uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, cv);
                            try (OutputStream o = getContentResolver().openOutputStream(uri)) {
                                byte[] b = new byte[8192]; int n;
                                while ((n = in.read(b)) > 0) o.write(b, 0, n);
                            }
                        }
                    }
                } catch (Exception e) { uri = null; }
                final Uri u = uri;
                runOnUiThread(() -> {
                    String t = texto == null ? "" : texto;
                    if (u == null) {
                        abrirFuera("https://wa.me/" + num + "?text=" + Uri.encode(t + (imgUrl != null && !imgUrl.isEmpty() ? "\n📷 Foto: " + imgUrl : "")));
                        return;
                    }
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("image/jpeg");
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.putExtra(Intent.EXTRA_TEXT, t);
                    if (!num.isEmpty()) i.putExtra("jid", num + "@s.whatsapp.net");
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    for (String pk : new String[]{"com.whatsapp", "com.whatsapp.w4b"}) {
                        try { i.setPackage(pk); startActivity(i); return; } catch (ActivityNotFoundException ex) { }
                    }
                    i.setPackage(null); i.removeExtra("jid");
                    try { startActivity(Intent.createChooser(i, "Enviar al proveedor")); } catch (Exception ex) { Principal.this.aviso("No encontré WhatsApp"); }
                });
            }).start();
        }

        @JavascriptInterface
        public void aviso(String t) { runOnUiThread(() -> Principal.this.aviso(t)); }

        /** ⏰ Pedidos: aviso en el celular a la hora del pedido, aunque la app esté cerrada. */
        @JavascriptInterface
        public void recordar(String id, String cuando, String titulo, String texto) {
            if (id == null || id.isEmpty()) return;
            long t;
            try { t = Long.parseLong(cuando); } catch (Exception e) { return; }
            final long hora = t;
            runOnUiThread(() -> {
                if (!esNuestro(Uri.parse(String.valueOf(w.getUrl())))) return;
                Recordatorio.programar(Principal.this, id, hora, titulo, texto);
                if (Build.VERSION.SDK_INT >= 33 && !pidioAvisos
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                    pidioAvisos = true;
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 53);
                }
            });
        }

        @JavascriptInterface
        public void cancelar(String id) {
            if (id == null || id.isEmpty()) return;
            runOnUiThread(() -> {
                if (!esNuestro(Uri.parse(String.valueOf(w.getUrl())))) return;
                Recordatorio.cancelar(Principal.this, id);
            });
        }

        /** 📞 Llamadas del equipo: quién es en este teléfono. */
        @JavascriptInterface
        public void llamRegistrar(String json) {
            runOnUiThread(() -> { if (conLlamadas() && esNuestro(Uri.parse(String.valueOf(w.getUrl())))) Timbre.registrar(Principal.this, json); });
        }

        @JavascriptInterface
        public void llamSalir(String q) {
            runOnUiThread(() -> { if (conLlamadas() && esNuestro(Uri.parse(String.valueOf(w.getUrl())))) Timbre.salir(Principal.this, q); });
        }

        @JavascriptInterface
        public void llamAbrir(String json) {
            runOnUiThread(() -> { if (conLlamadas() && esNuestro(Uri.parse(String.valueOf(w.getUrl())))) startActivity(Llamada.abrir(Principal.this, json)); });
        }

        @JavascriptInterface
        public void llamPermisos() { runOnUiThread(() -> { if (conLlamadas()) llamPaso(false); }); }

        @JavascriptInterface
        public String llamEstado() {
            if (!conLlamadas()) return "null";
            return "{\"avisos\":" + avisosOn() + ",\"mic\":" + tieneP(Manifest.permission.RECORD_AUDIO) + ",\"bateria\":" + sinAhorro() + ",\"pantalla\":" + pantallaOn() + "}";
        }

        /** 🛵 Entrega en vivo: empieza a mandar la ubicación (también con la pantalla apagada). */
        @JavascriptInterface
        public void rastreoIniciar(String id, String k, String url, String key, String extra) {
            final Intent i = new Intent(Principal.this, Rastreo.class).setAction(Rastreo.INICIAR)
                .putExtra("id", id).putExtra("k", k).putExtra("url", url).putExtra("key", key).putExtra("extra", extra);
            runOnUiThread(() -> {
                if (!esNuestro(Uri.parse(String.valueOf(w.getUrl())))) return;
                if (tieneUbi()) { iniciarServicio(i); return; }
                if (ubiNegada || pendRastreo != null) return;
                pendRastreo = i;
                pedirUbi(true);
            });
        }

        /** Se apaga al entregar o al marcar que no se pudo entregar. */
        @JavascriptInterface
        public void rastreoDetener(String id) {
            final Intent i = new Intent(Principal.this, Rastreo.class).setAction(Rastreo.DETENER).putExtra("id", id);
            runOnUiThread(() -> {
                if (!tieneUbi()) return;
                try { startService(i); } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void imprimir() {
            runOnUiThread(() -> {
                try {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    WebView v = ventanas.isEmpty() ? web : ventanas.get(ventanas.size() - 1);
                    pm.print("DALACELL", v.createPrintDocumentAdapter("DALACELL"), new PrintAttributes.Builder().build());
                } catch (Exception e) { Principal.this.aviso("No se pudo imprimir"); }
            });
        }

        @JavascriptInterface
        public void guardar(String dataUrl, String nombre, String mime) {
            try {
                int c = dataUrl.indexOf(',');
                byte[] bytes = Base64.decode(dataUrl.substring(c + 1), Base64.DEFAULT);
                if (mime == null || mime.isEmpty()) mime = "application/octet-stream";
                nombre = nombre.replaceAll("[\\\\/:*?\"<>|]", "_");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues();
                    cv.put(MediaStore.Downloads.DISPLAY_NAME, nombre);
                    cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(bytes); }
                } else {
                    File d = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (d != null && !d.exists()) d.mkdirs();
                    try (FileOutputStream o = new FileOutputStream(new File(d, nombre))) { o.write(bytes); }
                }
                final String n = nombre;
                runOnUiThread(() -> Principal.this.aviso("✅ Guardado en Descargas: " + n));
            } catch (Exception e) {
                runOnUiThread(() -> Principal.this.aviso("No se pudo guardar el archivo"));
            }
        }
    }
}
