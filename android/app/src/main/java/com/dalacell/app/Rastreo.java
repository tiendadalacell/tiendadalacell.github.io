package com.dalacell.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 🛵 Entrega en vivo (como Uber): manda la ubicación del mensajero SOLO mientras va en camino,
 * también con la pantalla apagada. Se apaga sola al entregar (o a las 4 horas).
 * © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
 */
public class Rastreo extends Service implements LocationListener {
    static final String INICIAR = "com.dalacell.app.RASTREO_INICIAR";
    static final String DETENER = "com.dalacell.app.RASTREO_DETENER";
    private static final String CANAL = "entregas";
    private static final int NOTI = 7;
    private static final long MAX_MS = 4L * 60 * 60 * 1000;

    private LocationManager lm;
    private SharedPreferences sp;
    private Handler h;
    private boolean escuchando = false;
    private long ultimo = 0;
    private final ExecutorService red = Executors.newSingleThreadExecutor();

    @Override
    public void onCreate() {
        super.onCreate();
        sp = getSharedPreferences("rastreo", Context.MODE_PRIVATE);
        lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
        h = new Handler(Looper.getMainLooper());
    }

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent in, int flags, int startId) {
        if (!ponerAdelante()) { parar(); return START_NOT_STICKY; }
        String a = in == null ? null : in.getAction();
        try {
            if (INICIAR.equals(a)) {
                String id = in.getStringExtra("id");
                if (id != null && id.length() >= 16) {
                    JSONObject act = activos();
                    JSONObject e = act.optJSONObject(id);
                    if (e == null) e = new JSONObject().put("t", System.currentTimeMillis());
                    e.put("k", s(in.getStringExtra("k"))).put("url", s(in.getStringExtra("url")))
                     .put("key", s(in.getStringExtra("key"))).put("extra", s(in.getStringExtra("extra")));
                    act.put(id, e);
                    guardar(act);
                }
            } else if (DETENER.equals(a)) {
                quitar(in.getStringExtra("id"));
            }
        } catch (Exception ignored) { }
        limpiarViejos();
        if (activos().length() == 0) { parar(); return START_NOT_STICKY; }
        escuchar();
        return START_STICKY;
    }

    private static String s(String x) { return x == null ? "" : x; }

    private JSONObject activos() {
        try { return new JSONObject(sp.getString("act", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    private void guardar(JSONObject o) { sp.edit().putString("act", o.toString()).apply(); }

    private void quitar(String id) {
        if (id == null) return;
        JSONObject o = activos();
        o.remove(id);
        guardar(o);
    }

    private void limpiarViejos() {
        JSONObject o = activos();
        List<String> viejos = new ArrayList<>();
        long now = System.currentTimeMillis();
        Iterator<String> it = o.keys();
        while (it.hasNext()) {
            String k = it.next();
            JSONObject e = o.optJSONObject(k);
            if (e == null || now - e.optLong("t", now) > MAX_MS) viejos.add(k);
        }
        for (String k : viejos) o.remove(k);
        if (!viejos.isEmpty()) guardar(o);
    }

    /** Notificación fija: el mensajero siempre sabe que está compartiendo la ubicación. */
    private boolean ponerAdelante() {
        try {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL) == null) {
                NotificationChannel c = new NotificationChannel(CANAL, "Entregas en camino", NotificationManager.IMPORTANCE_LOW);
                c.setDescription("Aviso mientras comparte su ubicación durante una entrega");
                nm.createNotificationChannel(c);
            }
            Intent abrir = getPackageManager().getLaunchIntentForPackage(getPackageName());
            PendingIntent pi = abrir == null ? null : PendingIntent.getActivity(this, 0, abrir,
                    Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT : PendingIntent.FLAG_UPDATE_CURRENT);
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CANAL) : new Notification.Builder(this);
            b.setSmallIcon(android.R.drawable.ic_menu_mylocation)
             .setContentTitle("🛵 Entrega en camino")
             .setContentText("La tienda y el cliente lo ven en el mapa. Se apaga al entregar.")
             .setOngoing(true);
            if (pi != null) b.setContentIntent(pi);
            Notification n = b.build();
            if (Build.VERSION.SDK_INT >= 29) startForeground(NOTI, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(NOTI, n);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private void escuchar() {
        if (escuchando) return;
        try {
            boolean alguno = false;
            if (lm.getAllProviders().contains(LocationManager.GPS_PROVIDER)) {
                lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 8000, 0, this, Looper.getMainLooper());
                alguno = true;
            }
            if (lm.getAllProviders().contains(LocationManager.NETWORK_PROVIDER)) {
                lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 15000, 0, this, Looper.getMainLooper());
                alguno = true;
            }
            escuchando = alguno;
            if (!alguno) parar();
        } catch (SecurityException e) {
            parar();
        } catch (Exception e) {
            escuchando = false;
        }
    }

    @Override
    public void onLocationChanged(Location l) {
        if (l == null) return;
        long now = System.currentTimeMillis();
        if (now - ultimo < 10000) return;
        ultimo = now;
        limpiarViejos();
        JSONObject act = activos();
        if (act.length() == 0) { parar(); return; }
        Iterator<String> it = act.keys();
        while (it.hasNext()) {
            final String id = it.next();
            final JSONObject e = act.optJSONObject(id);
            if (e == null) continue;
            try {
                JSONObject p;
                try { p = new JSONObject(e.optString("extra", "{}")); } catch (Exception x) { p = new JSONObject(); }
                p.put("id", id).put("k", e.optString("k"));
                p.put("lat", Math.round(l.getLatitude() * 1e6) / 1e6).put("lng", Math.round(l.getLongitude() * 1e6) / 1e6);
                if (l.hasAccuracy()) p.put("prec", Math.round(l.getAccuracy()));
                if (l.hasSpeed()) p.put("vel", Math.round(l.getSpeed() * 10) / 10.0);
                final String cuerpo = new JSONObject().put("p", p).toString();
                final String url = e.optString("url"), key = e.optString("key");
                if (url.isEmpty() || key.isEmpty()) continue;
                red.execute(() -> {
                    String r = enviar(url + "/rest/v1/rpc/rastreo_poner", key, cuerpo);
                    if (r != null && r.contains("fin")) h.post(() -> {
                        quitar(id);
                        if (activos().length() == 0) parar();
                    });
                });
            } catch (Exception ignored) { }
        }
    }

    private static String enviar(String url, String key, String cuerpo) {
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            c.setRequestProperty("Content-Type", "application/json");
            c.setRequestProperty("apikey", key);
            c.setRequestProperty("Authorization", "Bearer " + key);
            try (OutputStream o = c.getOutputStream()) { o.write(cuerpo.getBytes(StandardCharsets.UTF_8)); }
            if (c.getResponseCode() >= 300) return null;
            try (InputStream in = c.getInputStream()) {
                byte[] b = new byte[256];
                int n = in.read(b);
                return n > 0 ? new String(b, 0, n, StandardCharsets.UTF_8) : "";
            }
        } catch (Exception e) {
            return null;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private void parar() {
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        escuchando = false;
        try {
            if (Build.VERSION.SDK_INT >= 24) stopForeground(Service.STOP_FOREGROUND_REMOVE);
            else stopForeground(true);
        } catch (Exception ignored) { }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) { }
        red.shutdown();
        super.onDestroy();
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) { }
    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }
}
