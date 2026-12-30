package com.dalacell.app;

import android.net.Uri;
import android.util.Base64;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.EOFException;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/** Conexión de avisos en vivo (WebSocket). Solo recibe "revise"; nunca datos de la llamada.
 *  © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
class Canal {
    interface Oye { void listo(); void toque(); }
    private static final int LATIDO = 25000, MAX = 1 << 20;
    private final SecureRandom az = new SecureRandom();
    private volatile Socket s;
    private OutputStream out;
    private int ref = 0;

    void cortar() { Socket x = s; if (x != null) try { x.close(); } catch (Exception ignored) { } }

    /** Se queda escuchando hasta que se corte la conexión. */
    void escuchar(String url, String key, String canal, Oye oye) throws Exception {
        String host = Uri.parse(url).getHost();
        Socket base = new Socket();
        s = base;
        try {
            base.connect(new InetSocketAddress(host, 443), 15000);
            base.setSoTimeout(20000);
            SSLSocket t = (SSLSocket) ((SSLSocketFactory) SSLSocketFactory.getDefault()).createSocket(base, host, 443, true);
            s = t;
            t.startHandshake();
            if (!HttpsURLConnection.getDefaultHostnameVerifier().verify(host, t.getSession())) throw new IOException("certificado");
            out = t.getOutputStream();
            InputStream in = new BufferedInputStream(t.getInputStream());
            byte[] k = new byte[16];
            az.nextBytes(k);
            out.write(("GET /realtime/v1/websocket?apikey=" + Uri.encode(key) + "&vsn=1.0.0 HTTP/1.1\r\nHost: " + host
                + "\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: "
                + Base64.encodeToString(k, Base64.NO_WRAP) + "\r\n\r\n").getBytes(StandardCharsets.US_ASCII));
            out.flush();
            StringBuilder cab = new StringBuilder();
            while (cab.indexOf("\r\n\r\n") < 0) {
                int c = in.read();
                if (c < 0 || cab.length() > 16000) throw new EOFException();
                cab.append((char) c);
            }
            if (!cab.toString().startsWith("HTTP/1.1 101")) throw new IOException("sin canal");
            String tema = "realtime:" + canal;
            JSONObject cfg = new JSONObject().put("broadcast", new JSONObject().put("ack", false).put("self", false))
                .put("presence", new JSONObject().put("key", "")).put("postgres_changes", new org.json.JSONArray()).put("private", false);
            enviar(tema, "phx_join", new JSONObject().put("config", cfg));
            t.setSoTimeout(LATIDO);
            long vida = System.currentTimeMillis();
            long lat = vida;
            java.io.ByteArrayOutputStream junta = new java.io.ByteArrayOutputStream();
            while (true) {
                long now = System.currentTimeMillis();
                if (now - vida > 70000) throw new IOException("sin vida");
                if (now - lat >= LATIDO) { enviar("phoenix", "heartbeat", new JSONObject()); lat = now; }
                int b0;
                try { b0 = in.read(); } catch (SocketTimeoutException e) { continue; }
                if (b0 < 0) throw new EOFException();
                int b1 = leer(in);
                long n = b1 & 127;
                if (n == 126) n = (leer(in) << 8) | leer(in);
                else if (n == 127) { n = 0; for (int i = 0; i < 8; i++) n = (n << 8) | leer(in); }
                if (n < 0 || n > MAX || junta.size() > MAX) throw new IOException("grande");
                byte[] d = new byte[(int) n];
                for (int p = 0; p < d.length; ) { int r = in.read(d, p, d.length - p); if (r < 0) throw new EOFException(); p += r; }
                vida = System.currentTimeMillis();
                int op = b0 & 15;
                if (op == 8) throw new EOFException();
                if (op == 9) { trama(10, d); continue; }
                if (op == 10) continue;
                junta.write(d);
                if ((b0 & 128) == 0) continue;
                JSONObject m;
                try { m = new JSONObject(new String(junta.toByteArray(), StandardCharsets.UTF_8)); } catch (Exception e) { junta.reset(); continue; }
                junta.reset();
                String ev = m.optString("event");
                JSONObject pl = m.optJSONObject("payload");
                if (!tema.equals(m.optString("topic")) || pl == null) continue;
                if ("phx_reply".equals(ev) && "ok".equals(pl.optString("status"))) oye.listo();
                else if ("phx_reply".equals(ev) || "phx_error".equals(ev) || "phx_close".equals(ev)) throw new IOException(ev);
                else if ("broadcast".equals(ev) && "toque".equals(pl.optString("event"))) oye.toque();
            }
        } finally { cortar(); }
    }

    private static int leer(InputStream in) throws IOException { int c = in.read(); if (c < 0) throw new EOFException(); return c; }

    private void enviar(String tema, String ev, JSONObject pl) throws Exception {
        trama(1, new JSONObject().put("topic", tema).put("event", ev).put("payload", pl).put("ref", String.valueOf(++ref)).put("join_ref", "1")
            .toString().getBytes(StandardCharsets.UTF_8));
    }

    private void trama(int op, byte[] d) throws IOException {
        java.io.ByteArrayOutputStream b = new java.io.ByteArrayOutputStream();
        b.write(128 | op);
        if (d.length < 126) b.write(128 | d.length);
        else { b.write(128 | 126); b.write(d.length >> 8); b.write(d.length & 255); }
        byte[] m = new byte[4];
        az.nextBytes(m);
        b.write(m, 0, 4);
        for (int i = 0; i < d.length; i++) b.write(d[i] ^ m[i & 3]);
        out.write(b.toByteArray());
        out.flush();
    }
}
