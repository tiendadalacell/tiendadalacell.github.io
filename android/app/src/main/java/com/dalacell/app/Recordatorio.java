package com.dalacell.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;

import org.json.JSONObject;

import java.util.Map;

/**
 * Pedidos DALACELL — avisos a la hora de cada pedido, aunque la app esté cerrada.
 * Guarda cada aviso pendiente y lo vuelve a programar si el celular se reinicia.
 * © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
 */
public class Recordatorio extends BroadcastReceiver {
    static final String SONAR = "com.dalacell.app.RECORDATORIO";
    private static final String PREFS = "recordatorios";
    private static final String CANAL = "pedidos";

    /** Programa (o reprograma) el aviso de un pedido. */
    static void programar(Context c, String id, long cuando, String titulo, String texto) {
        try {
            JSONObject j = new JSONObject();
            j.put("t", cuando); j.put("ti", titulo); j.put("tx", texto);
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(id, j.toString()).apply();
        } catch (Exception ignored) { }
        alarma(c, id, cuando, titulo, texto);
    }

    static void cancelar(Context c, String id) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove(id).apply();
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            am.cancel(pendiente(c, id, null, null, PendingIntent.FLAG_UPDATE_CURRENT));
        } catch (Exception ignored) { }
    }

    private static int flags(int f) {
        return Build.VERSION.SDK_INT >= 23 ? f | PendingIntent.FLAG_IMMUTABLE : f;
    }

    private static PendingIntent pendiente(Context c, String id, String titulo, String texto, int f) {
        Intent i = new Intent(c, Recordatorio.class).setAction(SONAR).setData(android.net.Uri.parse("dlxped://" + id))
            .putExtra("id", id).putExtra("ti", titulo).putExtra("tx", texto);
        return PendingIntent.getBroadcast(c, id.hashCode(), i, flags(f));
    }

    private static void alarma(Context c, String id, long cuando, String titulo, String texto) {
        if (cuando <= System.currentTimeMillis()) return;
        try {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent pi = pendiente(c, id, titulo, texto, PendingIntent.FLAG_UPDATE_CURRENT);
            boolean exacta = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
            if (Build.VERSION.SDK_INT >= 23) {
                if (exacta) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, cuando, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, cuando, pi);
            }
        } catch (Exception ignored) { }
    }

    @Override
    public void onReceive(Context c, Intent in) {
        String a = in.getAction();
        if (SONAR.equals(a)) {
            String id = in.getStringExtra("id");
            if (id == null) return;
            c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove(id).apply();
            mostrar(c, id, in.getStringExtra("ti"), in.getStringExtra("tx"));
            return;
        }
        // Reinicio del celular o app actualizada: volver a programar los avisos pendientes.
        SharedPreferences sp = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        for (Map.Entry<String, ?> e : sp.getAll().entrySet()) {
            try {
                JSONObject j = new JSONObject(String.valueOf(e.getValue()));
                long t = j.getLong("t");
                if (t <= System.currentTimeMillis()) {
                    sp.edit().remove(e.getKey()).apply();
                    mostrar(c, e.getKey(), j.optString("ti"), j.optString("tx"));
                } else {
                    alarma(c, e.getKey(), t, j.optString("ti"), j.optString("tx"));
                }
            } catch (Exception ignored) { }
        }
    }

    private static void mostrar(Context c, String id, String titulo, String texto) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CANAL) == null) {
                NotificationChannel ch = new NotificationChannel(CANAL, "Avisos de pedidos", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                ch.enableLights(true);
                ch.setLightColor(Color.parseColor("#A43CFF"));
                nm.createNotificationChannel(ch);
            }
            Intent abrir = new Intent(c, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            PendingIntent pi = PendingIntent.getActivity(c, 7, abrir, flags(PendingIntent.FLAG_UPDATE_CURRENT));
            Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CANAL) : new Notification.Builder(c);
            b.setSmallIcon(android.R.drawable.ic_popup_reminder)
                .setContentTitle(titulo == null || titulo.isEmpty() ? "⏰ Pedido pendiente" : titulo)
                .setContentText(texto == null ? "" : texto)
                .setStyle(new Notification.BigTextStyle().bigText(texto == null ? "" : texto))
                .setColor(Color.parseColor("#A43CFF"))
                .setAutoCancel(true)
                .setContentIntent(pi);
            if (Build.VERSION.SDK_INT < 26) b.setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
            nm.notify(id.hashCode(), b.build());
        } catch (Exception ignored) { }
    }
}
