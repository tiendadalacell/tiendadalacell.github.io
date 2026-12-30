package com.dalacell.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

/**
 * 📞 Pantalla de la llamada, aparte del programa: con el teléfono bloqueado solo se ve la llamada, nunca las cuentas.
 * © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
 */
public class Llamada extends Activity {
    private static final String PAG = "https://tiendadalacell.github.io/llamada.html";
    private static final int PERM = 61;
    private WebView web;
    private String idAct = "";
    private boolean termino = false, altavoz = false, video = false;
    private PermissionRequest pide;
    private AudioManager am;
    private PowerManager.WakeLock cerca;

    static Intent abrir(Context c, String json) {
        return new Intent(c, Llamada.class).putExtra("d", json).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    }

    @SuppressLint("SetJavaScriptEnabled")
    @SuppressWarnings("deprecation")
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        String d = getIntent().getStringExtra("d");
        if (d == null || b != null) { finish(); return; }
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        am = (AudioManager) getSystemService(AUDIO_SERVICE);
        setVolumeControlStream(AudioManager.STREAM_VOICE_CALL);
        try {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            if (pm.isWakeLockLevelSupported(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK)) {
                cerca = pm.newWakeLock(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "dalacell:llamada");
                cerca.setReferenceCounted(false);
            }
        } catch (Exception ignored) { }
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0B0614"));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Puente(), "DalacellLlam");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !nuestra(r.getUrl()); }
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return !nuestra(Uri.parse(u)); }
            @SuppressWarnings("deprecation")
            @Override public void onReceivedError(WebView v, int c, String t, String u) {
                if (u != null && u.startsWith(PAG)) { android.widget.Toast.makeText(Llamada.this, "No hay internet para la llamada", android.widget.Toast.LENGTH_LONG).show(); finish(); }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onPermissionRequest(PermissionRequest r) { runOnUiThread(() -> permiso(r)); }
        });
        setContentView(web);
        cargar(d);
    }

    private static boolean nuestra(Uri u) { return "https".equals(u.getScheme()) && "tiendadalacell.github.io".equalsIgnoreCase(u.getHost()) && "/llamada.html".equals(u.getPath()); }

    private void cargar(String d) {
        try { idAct = new JSONObject(d).optString("id"); } catch (Exception e) { idAct = ""; }
        web.loadUrl(PAG + "#" + Uri.encode(d));
    }

    /** Tocaron "Contestar" en el aviso con la pantalla de la llamada ya abierta. */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        String d = i.getStringExtra("d");
        if (d == null || web == null) return;
        try {
            JSONObject o = new JSONObject(d);
            if (!idAct.isEmpty() && idAct.equals(o.optString("id"))) {
                if (o.optBoolean("ya")) web.evaluateJavascript("window.LLAMADA&&LLAMADA.contestar()", null);
            } else if (termino) { finish(); startActivity(abrir(this, d)); }
        } catch (Exception ignored) { }
    }

    // ---- Micrófono y cámara: solo para la página de la llamada
    private void permiso(PermissionRequest r) {
        if (!"tiendadalacell.github.io".equalsIgnoreCase(r.getOrigin().getHost())) { r.deny(); return; }
        List<String> f = new ArrayList<>();
        for (String x : r.getResources()) {
            String p = PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x) ? Manifest.permission.RECORD_AUDIO : PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x) ? Manifest.permission.CAMERA : null;
            if (p == null) { r.deny(); return; }
            if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) f.add(p);
        }
        if (f.isEmpty()) { r.grant(r.getResources()); return; }
        if (pide != null) pide.deny();
        pide = r;
        requestPermissions(f.toArray(new String[0]), PERM);
    }

    @Override
    public void onRequestPermissionsResult(int q, String[] p, int[] r) {
        super.onRequestPermissionsResult(q, p, r);
        if (q != PERM || pide == null) return;
        boolean ok = r.length > 0;
        for (int x : r) if (x != PackageManager.PERMISSION_GRANTED) ok = false;
        PermissionRequest y = pide;
        pide = null;
        if (ok) { y.grant(y.getResources()); if (!termino) Timbre.orden(this, Timbre.HABLAR); } else y.deny();
    }

    // ---- Sonido
    @SuppressWarnings("deprecation")
    private void sonido() {
        if (termino) return;
        try {
            am.setMode(AudioManager.MODE_IN_COMMUNICATION);
            if (Build.VERSION.SDK_INT >= 31) {
                int[] orden = altavoz ? new int[]{AudioDeviceInfo.TYPE_BUILTIN_SPEAKER}
                    : new int[]{AudioDeviceInfo.TYPE_BLUETOOTH_SCO, AudioDeviceInfo.TYPE_BLE_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_USB_HEADSET, AudioDeviceInfo.TYPE_BUILTIN_EARPIECE};
                fuera:
                for (int t : orden) for (AudioDeviceInfo x : am.getAvailableCommunicationDevices()) if (x.getType() == t) { am.setCommunicationDevice(x); break fuera; }
            } else am.setSpeakerphoneOn(altavoz);
        } catch (Exception ignored) { }
        oreja();
    }

    private void oreja() {
        if (cerca == null) return;
        try { if (!termino && !altavoz && !video) cerca.acquire(3 * 60 * 60 * 1000L); else if (cerca.isHeld()) cerca.release(); } catch (Exception ignored) { }
    }

    @SuppressWarnings("deprecation")
    private void soltar() {
        if (termino) return;
        termino = true;
        oreja();
        try {
            if (Build.VERSION.SDK_INT >= 31) am.clearCommunicationDevice(); else am.setSpeakerphoneOn(false);
            am.setMode(AudioManager.MODE_NORMAL);
            am.abandonAudioFocus(null);
        } catch (Exception ignored) { }
        Timbre.orden(this, Timbre.TERMINO);
    }

    /** Atrás no cuelga: la llamada sigue y se vuelve desde el aviso. */
    @Override public void onBackPressed() { if (termino) finish(); else moveTaskToBack(true); }

    @Override
    protected void onDestroy() {
        if (web != null) {
            if (!termino) { web.evaluateJavascript("window.LLAMADA&&LLAMADA.colgar()", null); }
            soltar();
            final WebView w = web;
            web = null;
            w.postDelayed(w::destroy, 1500); // da tiempo de avisar que colgó
        }
        super.onDestroy();
    }

    private class Puente {
        @JavascriptInterface
        public String sesion() {
            SharedPreferences p = Timbre.sp(Llamada.this);
            try { return new JSONObject().put("q", p.getString("q", "")).put("s", p.getString("s", "")).toString(); } catch (Exception e) { return "null"; }
        }
        @SuppressWarnings("deprecation")
        @JavascriptInterface
        public void altavoz(boolean on) { runOnUiThread(() -> { altavoz = on; if (hablo) sonido(); }); }
        @JavascriptInterface
        public void video(boolean on) { runOnUiThread(() -> { video = on; if (hablo) oreja(); }); }
        @SuppressWarnings("deprecation")
        @JavascriptInterface
        public void hablando() { runOnUiThread(() -> { hablo = true; am.requestAudioFocus(null, AudioManager.STREAM_VOICE_CALL, AudioManager.AUDIOFOCUS_GAIN_TRANSIENT); sonido(); Timbre.orden(Llamada.this, Timbre.HABLAR); }); }
        @JavascriptInterface
        public void conecto() { runOnUiThread(() -> sonido()); }
        @JavascriptInterface
        public void callar() { Timbre.orden(Llamada.this, Timbre.CALLAR); }
        @JavascriptInterface
        public void termino() { runOnUiThread(() -> soltar()); }
        @JavascriptInterface
        public void cerrar() { runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask(); else finish(); }); }
    }
    private boolean hablo = false;
}
