package at.festkassa.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.util.Base64;

import org.json.JSONObject;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Print helper for devices whose built-in web engine is too old for Festkassa (e.g. Android 6 with WebView 52).
 * Festkassa then runs in Chrome, and Chrome sends the receipts to this little server on the device itself
 * (http://127.0.0.1:41414), which prints them on the built-in printer.
 * Only requests from the Festkassa server address configured in the app are accepted.
 */
public class PrintService extends Service {
    static final int PORT = 41414;
    private static final String CHANNEL = "print";
    private volatile ServerSocket server;
    private volatile boolean stopped;
    private Thread loop;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(1, notification());
        if (loop == null || !loop.isAlive()) {
            loop = new Thread(new Runnable() { @Override public void run() { serve(); } }, "festkassa-print");
            loop.start();
        }
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        stopped = true;
        try { if (server != null) server.close(); } catch (Exception ignored) { }
        super.onDestroy();
    }

    @SuppressWarnings("deprecation")
    private Notification notification() {
        Intent open = new Intent(this, MainActivity.class).putExtra("setup", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Festkassa Druck", NotificationManager.IMPORTANCE_LOW));
            b = new Notification.Builder(this, CHANNEL);
        } else {
            b = new Notification.Builder(this).setPriority(Notification.PRIORITY_LOW);
        }
        return b.setSmallIcon(R.mipmap.ic_launcher).setContentTitle("Festkassa Druck bereit")
            .setContentText("Belege werden auf dem eingebauten Drucker gedruckt").setContentIntent(pi).setOngoing(true).build();
    }

    private String allowedOrigin() {
        SharedPreferences p = getSharedPreferences("festkassa", MODE_PRIVATE);
        String u = p.getString("serverUrl", "");
        if (u.isEmpty()) return "";
        Uri x = Uri.parse(u);
        return (x.getScheme() + "://" + x.getAuthority()).toLowerCase(Locale.ROOT);
    }

    private void serve() {
        while (!stopped) {
            try {
                server = new ServerSocket(PORT, 20, InetAddress.getByName("127.0.0.1"));
                while (!server.isClosed()) {
                    final Socket s = server.accept();
                    new Thread(new Runnable() { @Override public void run() { handle(s); } }).start();
                }
            } catch (Exception e) {
                if (stopped) return;
                try { if (server != null) server.close(); } catch (Exception ignored) { }
                try { Thread.sleep(2000); } catch (InterruptedException ie) { return; } // port busy? try again
            }
        }
    }

    private void handle(Socket s) {
        try {
            s.setSoTimeout(30000);
            InputStream in = new BufferedInputStream(s.getInputStream());
            String requestLine = readLine(in);
            if (requestLine == null) { s.close(); return; }
            String[] parts = requestLine.split(" ");
            String method = parts.length > 0 ? parts[0] : "", path = parts.length > 1 ? parts[1] : "/";
            Map<String, String> h = new HashMap<String, String>();
            String line;
            while ((line = readLine(in)) != null && !line.isEmpty()) {
                int c = line.indexOf(':');
                if (c > 0) h.put(line.substring(0, c).trim().toLowerCase(Locale.ROOT), line.substring(c + 1).trim());
            }
            int len = 0;
            try { len = Integer.parseInt(h.containsKey("content-length") ? h.get("content-length") : "0"); } catch (NumberFormatException ignored) { }
            if (len > 2 * 1024 * 1024) { respond(s, 413, "", "{\"ok\":false,\"error\":\"too large\"}"); return; }
            byte[] body = new byte[Math.max(0, len)];
            int off = 0;
            while (off < len) { int r = in.read(body, off, len - off); if (r < 0) break; off += r; }

            String origin = h.containsKey("origin") ? h.get("origin").toLowerCase(Locale.ROOT) : "";
            String allowed = allowedOrigin();
            boolean ok = !allowed.isEmpty() && origin.equals(allowed);
            if (!ok) { respond(s, 403, "", "{\"ok\":false,\"error\":\"origin not allowed\"}"); return; }
            if (method.equals("OPTIONS")) { respond(s, 204, origin, ""); return; }

            JSONObject res = new JSONObject();
            if (method.equals("GET") && path.startsWith("/info")) {
                res.put("ok", true);
                res.put("version", version());
                res.put("printer", Printer.get().describe());
                res.put("mode", "helper");
            } else if (method.equals("POST") && path.startsWith("/print")) {
                byte[] data;
                try { data = Base64.decode(new String(body, "UTF-8").trim(), Base64.DEFAULT); }
                catch (IllegalArgumentException e) { data = null; }
                if (data == null || data.length == 0) { res.put("ok", false); res.put("error", "Ungültige Druckdaten"); }
                else { String err = Printer.get().printSync(data); res.put("ok", err == null); if (err != null) res.put("error", err); }
            } else if (method.equals("POST") && path.startsWith("/setup")) {
                startActivity(new Intent(this, MainActivity.class).putExtra("setup", true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                res.put("ok", true);
            } else {
                respond(s, 404, origin, "{\"ok\":false}");
                return;
            }
            respond(s, 200, origin, res.toString());
        } catch (Exception e) {
            try { s.close(); } catch (Exception ignored) { }
        }
    }

    private static String readLine(InputStream in) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        int c;
        while ((c = in.read()) != -1) {
            if (c == '\n') break;
            if (c != '\r') b.write(c);
            if (b.size() > 8192) break;
        }
        if (c == -1 && b.size() == 0) return null;
        return b.toString("UTF-8");
    }

    private static void respond(Socket s, int code, String origin, String body) throws Exception {
        byte[] b = body.getBytes("UTF-8");
        StringBuilder sb = new StringBuilder();
        sb.append("HTTP/1.1 ").append(code).append(code == 200 ? " OK" : code == 204 ? " No Content" : " Error").append("\r\n");
        if (!origin.isEmpty()) {
            sb.append("Access-Control-Allow-Origin: ").append(origin).append("\r\n");
            sb.append("Access-Control-Allow-Methods: GET, POST, OPTIONS\r\n");
            sb.append("Access-Control-Allow-Headers: Content-Type\r\n");
            sb.append("Access-Control-Allow-Private-Network: true\r\n");
            sb.append("Access-Control-Max-Age: 600\r\n");
            sb.append("Vary: Origin\r\n");
        }
        sb.append("Content-Type: application/json; charset=utf-8\r\n");
        sb.append("Cache-Control: no-store\r\n");
        sb.append("Content-Length: ").append(b.length).append("\r\n");
        sb.append("Connection: close\r\n\r\n");
        OutputStream out = s.getOutputStream();
        out.write(sb.toString().getBytes("UTF-8"));
        out.write(b);
        out.flush();
        s.close();
    }

    private String version() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }
}
