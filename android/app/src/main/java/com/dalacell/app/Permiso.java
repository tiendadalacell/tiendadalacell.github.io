package com.dalacell.app;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Locale;
import java.util.UUID;

/**
 * 📱 Permiso por aparato, igual que en Windows (escritorio/permiso.js): cada app en cada celular tiene su código.
 * El dueño lo autoriza en Panel → Aparatos con permiso (descargas/compus.json {c:[{h,f}]}). La app de clientes no lo usa.
 * Sin internet abre 15 días si ya tenía permiso.
 * © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados.
 */
final class Permiso {
    private static final String ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    private static final long DIA = 86400000L;
    /** La última revisión no encontró internet: hay que repetirla pronto. */
    static volatile boolean sinRed = false;
    private Permiso() { }

    static boolean aplica(Context c) { return c.getString(R.string.pide_permiso).equals("si"); }

    private static SharedPreferences mem(Context c) { return c.getSharedPreferences("permiso", Context.MODE_PRIVATE); }

    static byte[] sha(String t) throws Exception { return MessageDigest.getInstance("SHA-256").digest(t.getBytes("UTF-8")); }

    @SuppressLint("HardwareIds")
    static String codigo(Context c) {
        try {
            String id = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ANDROID_ID);
            if (id == null || id.length() < 8 || id.equals("9774d56d682e549c")) {
                id = mem(c).getString("id", null);
                if (id == null) { id = UUID.randomUUID().toString(); mem(c).edit().putString("id", id).apply(); }
            }
            byte[] b = sha("dalacell-compu:" + (id + "|" + c.getPackageName()).toLowerCase(Locale.ROOT));
            long n = 0;
            for (int i = 0; i < 8; i++) n = (n << 8) | (b[i] & 0xff);
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < 10; i++) { s.append(ABC.charAt((int) (n & 31))); n >>>= 5; }
            return s.substring(0, 4) + "-" + s.substring(4, 8) + "-" + s.substring(8);
        } catch (Exception e) { return "0000-0000-00"; }
    }

    static String huella(String cod) {
        try {
            StringBuilder s = new StringBuilder();
            for (byte x : sha("dalacell-permiso:" + cod.replace("-", ""))) s.append(String.format(Locale.ROOT, "%02x", x & 0xff));
            return s.toString();
        } catch (Exception e) { return ""; }
    }

    /** Tenía permiso y se revisó hace menos de 15 días: abre de una vez y se revisa por detrás. */
    static boolean vigente(Context c) {
        SharedPreferences m = mem(c);
        long d = System.currentTimeMillis() - m.getLong("t", 0);
        return huella(codigo(c)).equals(m.getString("h", "")) && d > -DIA && d < 15 * DIA;
    }

    /** "permiso", "pendiente", "quitado", "sin-internet" o "vencido". Va en un hilo aparte. */
    static String revisar(Context c) {
        String h = huella(codigo(c));
        SharedPreferences m = mem(c);
        boolean tenia = h.equals(m.getString("h", ""));
        JSONArray l = null;
        boolean viva = false;
        try { l = new JSONObject(leer(c.getString(R.string.permiso_directo), true)).getJSONArray("c"); viva = true; } catch (Exception e) { }
        if (l == null) try { l = new JSONObject(leer(c.getString(R.string.permiso_copia) + "?_=" + System.currentTimeMillis(), false)).getJSONArray("c"); } catch (Exception e) { }
        sinRed = l == null;
        if (l == null) return vigente(c) ? "permiso" : tenia ? "vencido" : "sin-internet";
        for (int i = 0; i < l.length(); i++) {
            JSONObject x = l.optJSONObject(i);
            if (x != null && h.equals(x.optString("h"))) {
                m.edit().putString("h", h).putLong("t", System.currentTimeMillis()).putInt("dudas", 0).apply();
                return "permiso";
            }
        }
        /* la copia de la página puede venir atrasada: no se cierra a la primera */
        if (vigente(c) && !viva && m.getInt("dudas", 0) == 0) { m.edit().putInt("dudas", 1).apply(); return "permiso"; }
        m.edit().remove("h").remove("t").remove("dudas").apply();
        return tenia ? "quitado" : "pendiente";
    }

    static String modelo() {
        String f = Build.MANUFACTURER == null ? "" : Build.MANUFACTURER, d = Build.MODEL == null ? "" : Build.MODEL;
        String t = d.toLowerCase(Locale.ROOT).startsWith(f.toLowerCase(Locale.ROOT)) ? d : f + " " + d;
        return t.isEmpty() ? "Celular" : t.substring(0, 1).toUpperCase(Locale.ROOT) + t.substring(1);
    }

    /** Le avisa al dueño que este aparato existe (Panel → Aparatos con permiso). */
    static void latido(Context c, boolean ok) {
        try {
            JSONObject p = new JSONObject().put("disp", "compu-" + codigo(c).replace("-", "")).put("app", "permiso:" + c.getPackageName())
                .put("pagina", ok ? "con permiso" : "esperando permiso").put("modelo", modelo()).put("android", Build.VERSION.RELEASE);
            HttpURLConnection k = (HttpURLConnection) new URL("https://kerqjontlqwzfjljfenv.supabase.co/rest/v1/rpc/app_latido").openConnection();
            k.setConnectTimeout(12000); k.setReadTimeout(12000); k.setRequestMethod("POST"); k.setDoOutput(true);
            k.setRequestProperty("apikey", "sb_publishable_MeFKcXxdnC792YfsMZgDjA_HxLoD7NS");
            k.setRequestProperty("Content-Type", "application/json");
            try (OutputStream o = k.getOutputStream()) { o.write(new JSONObject().put("p", p).toString().getBytes("UTF-8")); }
            k.getResponseCode(); k.disconnect();
        } catch (Exception e) { }
    }

    private static String leer(String u, boolean directo) throws Exception {
        HttpURLConnection k = (HttpURLConnection) new URL(u).openConnection();
        k.setConnectTimeout(12000); k.setReadTimeout(12000); k.setUseCaches(false);
        if (directo) k.setRequestProperty("Accept", "application/vnd.github.raw+json");
        try {
            if (k.getResponseCode() != 200) throw new Exception("http " + k.getResponseCode());
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            try (InputStream in = k.getInputStream()) { byte[] b = new byte[4096]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); }
            return o.toString("UTF-8");
        } finally { k.disconnect(); }
    }
}
