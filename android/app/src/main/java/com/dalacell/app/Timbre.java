package com.dalacell.app;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * 📞 Queda pendiente de las llamadas del equipo aunque la app esté cerrada, y timbra.
 * Solo pregunta por las llamadas de la persona que entró en este teléfono.
 * © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
 */
public class Timbre extends Service {
    static final String RECHAZAR = "com.dalacell.app.LLAM_RECHAZAR", CALLAR = "com.dalacell.app.LLAM_CALLAR",
        HABLAR = "com.dalacell.app.LLAM_HABLAR", TERMINO = "com.dalacell.app.LLAM_TERMINO";
    private static final int N_FIJA = 21, N_ENTRA = 22, N_PERD = 23;
    private static final String C_ESP = "llam-espera", C_ENT = "llam-entra", C_PER = "llam-perdidas";

    private volatile boolean vivo = true, avisosOk = false;
    private HandlerThread ht;
    private Handler h;
    private Thread hilo;
    private Canal canal;
    private MediaPlayer mp;
    private Vibrator vib;
    private PowerManager.WakeLock wl;
    private ConnectivityManager.NetworkCallback redCb;
    private String sonando = "", callada = "";
    private boolean hablando = false;

    // ---- Quién es en este teléfono
    static SharedPreferences sp(Context c) { return c.getSharedPreferences("llam", MODE_PRIVATE); }
    static boolean activo(Context c) { return !sp(c).getString("s", "").isEmpty(); }

    static void encender(Context c) {
        if (!activo(c)) return;
        orden(c, null);
    }

    static void orden(Context c, String accion) {
        try {
            Intent i = new Intent(c, Timbre.class).setAction(accion);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (Exception ignored) { }
    }

    static void registrar(Context c, String json) {
        try {
            JSONObject o = new JSONObject(json);
            String url = o.optString("url");
            if (!url.matches("https://[a-z0-9]+\\.supabase\\.co") || o.optString("s").length() < 32 || o.optString("q").isEmpty()) return;
            SharedPreferences p = sp(c);
            // En la app del dueño, entrar a probar como colaborador no le quita las llamadas al dueño.
            if ("com.dalacell.tienda".equals(c.getPackageName()) && "dueno".equals(p.getString("q", "")) && !"dueno".equals(o.optString("q"))) return;
            boolean otro = !o.optString("s").equals(p.getString("s", ""));
            SharedPreferences.Editor e = p.edit().putString("q", o.optString("q")).putString("s", o.optString("s")).putString("url", url)
                .putString("key", o.optString("key")).putString("nombres", String.valueOf(o.optJSONObject("nombres")));
            if (otro) e.remove("perd").remove("canal");
            e.apply();
            if (otro) c.stopService(new Intent(c, Timbre.class));
            encender(c);
        } catch (Exception ignored) { }
    }

    static void salir(Context c, String q) {
        if (q != null && !q.isEmpty() && !q.equals(sp(c).getString("q", ""))) return;
        sp(c).edit().clear().apply();
        c.stopService(new Intent(c, Timbre.class));
    }

    static String nombre(Context c, String id) {
        if ("dueno".equals(id)) return "DALACELL STORE";
        try { String n = new JSONObject(sp(c).getString("nombres", "{}")).optString(id); if (!n.isEmpty()) return n; } catch (Exception ignored) { }
        return "Equipo DALACELL";
    }

    static JSONObject rpc(Context c, String fn, JSONObject x) throws Exception {
        SharedPreferences p = sp(c);
        x.put("q", p.getString("q", "")).put("s", p.getString("s", ""));
        HttpURLConnection u = (HttpURLConnection) new URL(p.getString("url", "") + "/rest/v1/rpc/" + fn).openConnection();
        try {
            u.setConnectTimeout(12000);
            u.setReadTimeout(12000);
            u.setRequestMethod("POST");
            u.setDoOutput(true);
            u.setRequestProperty("Content-Type", "application/json");
            u.setRequestProperty("apikey", p.getString("key", ""));
            u.setRequestProperty("Authorization", "Bearer " + p.getString("key", ""));
            try (OutputStream o = u.getOutputStream()) { o.write(new JSONObject().put("p", x).toString().getBytes(StandardCharsets.UTF_8)); }
            if (u.getResponseCode() >= 300) throw new Exception("nube " + u.getResponseCode());
            try (InputStream in = u.getInputStream()) {
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] t = new byte[4096];
                int n;
                while ((n = in.read(t)) > 0) b.write(t, 0, n);
                return new JSONObject(new String(b.toByteArray(), StandardCharsets.UTF_8));
            }
        } finally { u.disconnect(); }
    }

    // ---- Vida del servicio
    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        canales();
        ht = new HandlerThread("timbre");
        ht.start();
        h = new Handler(ht.getLooper());
        vib = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        try {
            wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "dalacell:timbre");
            wl.setReferenceCounted(false);
            wl.acquire();
        } catch (Exception ignored) { }
    }

    @Override
    public int onStartCommand(Intent in, int f, int id) {
        String a = in == null ? null : in.getAction();
        if (HABLAR.equals(a)) hablando = true;
        if (TERMINO.equals(a)) hablando = false;
        adelante();
        if (!activo(this)) { stopSelf(); return START_NOT_STICKY; }
        if (RECHAZAR.equals(a)) {
            final String x = in.getStringExtra("id");
            h.post(() -> { callar(true); try { rpc(this, "llam_colgar", new JSONObject().put("id", x)); } catch (Exception ignored) { } });
        } else if (CALLAR.equals(a) || HABLAR.equals(a)) h.post(() -> callar(true));
        else if (TERMINO.equals(a)) h.post(() -> { callar(false); h.postDelayed(ver, 1500); });
        if (hilo == null) {
            hilo = new Thread(this::conectado, "timbre-red");
            hilo.start();
            h.post(ver);
            red();
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        vivo = false;
        if (canal != null) canal.cortar();
        if (hilo != null) hilo.interrupt();
        try { if (redCb != null) ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).unregisterNetworkCallback(redCb); } catch (Exception ignored) { }
        h.removeCallbacksAndMessages(null);
        h.post(() -> { callar(false); ht.quitSafely(); });
        try { if (wl != null) wl.release(); } catch (Exception ignored) { }
        super.onDestroy();
    }

    private void adelante() {
        Intent i = hablando ? new Intent(this, Llamada.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) : getPackageManager().getLaunchIntentForPackage(getPackageName());
        Notification.Builder b = con(C_ESP).setSmallIcon(android.R.drawable.sym_action_call)
            .setContentTitle(hablando ? "Llamada en curso" : "Listo para recibir llamadas")
            .setContentText(hablando ? "Toque para volver a la llamada" : "Llamadas del equipo DALACELL").setOngoing(true).setShowWhen(false);
        if (i != null) b.setContentIntent(PendingIntent.getActivity(this, hablando ? 31 : 30, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        Notification n = b.build();
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                int t = ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE;
                if (hablando) {
                    int m = t;
                    if (tiene(Manifest.permission.RECORD_AUDIO)) m |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE;
                    if (tiene(Manifest.permission.CAMERA)) m |= ServiceInfo.FOREGROUND_SERVICE_TYPE_CAMERA;
                    try { startForeground(N_FIJA, n, m); return; } catch (Exception ignored) { }
                }
                startForeground(N_FIJA, n, t);
            } else startForeground(N_FIJA, n);
        } catch (Exception ignored) { }
    }

    private boolean tiene(String p) { return Build.VERSION.SDK_INT < 23 || checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }

    private void canales() {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        nm.createNotificationChannel(new NotificationChannel(C_ESP, "Listo para llamadas", NotificationManager.IMPORTANCE_MIN));
        NotificationChannel e = new NotificationChannel(C_ENT, "Llamadas entrantes", NotificationManager.IMPORTANCE_HIGH);
        e.setSound(null, null);
        e.enableVibration(false);
        e.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(e);
        nm.createNotificationChannel(new NotificationChannel(C_PER, "Llamadas perdidas", NotificationManager.IMPORTANCE_DEFAULT));
    }

    @SuppressWarnings("deprecation")
    private Notification.Builder con(String c) { return Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, c) : new Notification.Builder(this); }

    /** Al cambiar de wifi a datos (o volver la señal) se reconecta de una vez. */
    private void red() {
        if (Build.VERSION.SDK_INT < 24) return;
        try {
            redCb = new ConnectivityManager.NetworkCallback() {
                private Network ult;
                @Override public void onAvailable(Network n) {
                    boolean cambio = ult != null && !ult.equals(n);
                    ult = n;
                    if (cambio && canal != null) canal.cortar();
                    Thread t = hilo;
                    if (t != null) t.interrupt();
                    h.removeCallbacks(ver);
                    h.postDelayed(ver, 800);
                }
            };
            ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).registerDefaultNetworkCallback(redCb);
        } catch (Exception ignored) { }
    }

    // ---- Avisos en vivo
    private void conectado() {
        long esp = 2000;
        while (vivo) {
            avisosOk = false;
            long ini = System.currentTimeMillis();
            try {
                SharedPreferences p = sp(this);
                String c = p.getString("canal", "");
                if (c.isEmpty()) {
                    JSONObject r = rpc(this, "llam_yo", new JSONObject());
                    if (r.has("no")) { h.post(this::sinPermiso); return; }
                    c = r.getString("canal");
                    p.edit().putString("canal", c).apply();
                }
                canal = new Canal();
                if (!vivo) return;
                canal.escuchar(p.getString("url", ""), p.getString("key", ""), c, new Canal.Oye() {
                    @Override public void listo() { h.post(() -> revisar(true)); } // pide un aviso de prueba para saber si de verdad llegan
                    @Override public void toque() { avisosOk = true; h.removeCallbacks(ver); h.post(ver); }
                });
            } catch (Exception ignored) { }
            avisosOk = false;
            if (!vivo) return;
            if (System.currentTimeMillis() - ini > 60000) esp = 2000;
            try { Thread.sleep(esp); esp = Math.min(esp * 2, 60000); } catch (InterruptedException e) { esp = 2000; }
        }
    }

    // ---- ¿Me está sonando algo?
    private final Runnable ver = () -> revisar(false);

    private void revisar(boolean eco) {
        if (!vivo) return;
        h.removeCallbacks(ver);
        try {
            JSONObject x = new JSONObject();
            if (eco) x.put("eco", 1);
            JSONObject r = rpc(this, "llam_timbre", x);
            if (!vivo) return;
            if (r.has("no")) { sinPermiso(); return; }
            JSONObject s = r.optJSONObject("suena"), p = r.optJSONObject("perd");
            if (s == null) { callar(false); callada = ""; }
            else if (!s.optString("id").equals(sonando) && !s.optString("id").equals(callada) && !hablando) timbrar(s);
            perdida(p);
        } catch (Exception ignored) { }
        h.postDelayed(ver, !sonando.isEmpty() ? 2000 : avisosOk ? 60000 : 8000);
    }

    private void sinPermiso() { salir(this, null); }

    private void timbrar(JSONObject s) {
        String id = s.optString("id"), n = nombre(this, s.optString("de"));
        boolean video = s.optBoolean("video");
        sonando = id;
        try {
            JSONObject d = new JSONObject().put("m", "entra").put("id", id).put("n", n).put("video", video);
            PendingIntent ver = PendingIntent.getActivity(this, 32, Llamada.abrir(this, d.toString()), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            PendingIntent si = PendingIntent.getActivity(this, 33, Llamada.abrir(this, d.put("ya", true).toString()), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            PendingIntent no = PendingIntent.getService(this, 34, new Intent(this, Timbre.class).setAction(RECHAZAR).putExtra("id", id), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            Notification.Builder b = con(C_ENT).setSmallIcon(android.R.drawable.sym_call_incoming).setContentTitle(n)
                .setContentText(video ? "Videollamada entrante" : "Llamada entrante").setCategory(Notification.CATEGORY_CALL)
                .setVisibility(Notification.VISIBILITY_PUBLIC).setOngoing(true).setContentIntent(ver).setFullScreenIntent(ver, true);
            if (Build.VERSION.SDK_INT >= 31) b.setStyle(Notification.CallStyle.forIncomingCall(new android.app.Person.Builder().setName(n).setImportant(true).build(), no, si));
            else {
                b.setPriority(Notification.PRIORITY_MAX);
                b.addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel, "Rechazar", no).build());
                b.addAction(new Notification.Action.Builder(android.R.drawable.sym_action_call, "Contestar", si).build());
            }
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(N_ENTRA, b.build());
        } catch (Exception ignored) { }
        sonido();
    }

    /** Respeta el modo silencio y vibración del teléfono. */
    private void sonido() {
        AudioManager am = (AudioManager) getSystemService(AUDIO_SERVICE);
        int modo = am.getRingerMode();
        AudioAttributes at = new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        if (modo == AudioManager.RINGER_MODE_NORMAL) {
            for (android.net.Uri u : new android.net.Uri[]{Settings.System.DEFAULT_RINGTONE_URI, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)}) {
                try {
                    mp = new MediaPlayer();
                    mp.setAudioAttributes(at);
                    mp.setDataSource(this, u);
                    mp.setLooping(true);
                    mp.prepare();
                    mp.start();
                    break;
                } catch (Exception e) { try { mp.release(); } catch (Exception ignored) { } mp = null; }
            }
        }
        if (modo != AudioManager.RINGER_MODE_SILENT && vib != null) {
            long[] v = {0, 700, 900};
            try { if (Build.VERSION.SDK_INT >= 26) vib.vibrate(VibrationEffect.createWaveform(v, 0), at); else vib.vibrate(v, 0, at); } catch (Exception ignored) { }
        }
    }

    /** recordar: esa misma llamada ya no vuelve a timbrar. */
    private void callar(boolean recordar) {
        if (recordar && !sonando.isEmpty()) callada = sonando;
        sonando = "";
        try { if (mp != null) { mp.stop(); mp.release(); } } catch (Exception ignored) { }
        mp = null;
        try { if (vib != null) vib.cancel(); } catch (Exception ignored) { }
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(N_ENTRA);
    }

    private void perdida(JSONObject p) {
        SharedPreferences s = sp(this);
        String id = p == null ? "-" : p.optString("id"), ult = s.getString("perd", null);
        if (id.equals(ult) || (p == null && ult != null)) return;
        s.edit().putString("perd", id).apply();
        if (ult == null || p == null) return;
        Intent i = getPackageManager().getLaunchIntentForPackage(getPackageName());
        Notification.Builder b = con(C_PER).setSmallIcon(android.R.drawable.sym_call_missed).setAutoCancel(true)
            .setContentTitle("Llamada perdida").setContentText(nombre(this, p.optString("de")));
        if (i != null) b.setContentIntent(PendingIntent.getActivity(this, 35, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT));
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(N_PERD, b.build());
    }
}
