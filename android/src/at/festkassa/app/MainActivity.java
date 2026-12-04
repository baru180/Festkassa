package at.festkassa.app;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.Typeface;
import android.net.Uri;
import android.net.http.SslCertificate;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.security.KeyChain;
import android.widget.CheckBox;
import android.widget.CompoundButton;
import android.content.pm.ResolveInfo;
import java.util.Enumeration;
import java.util.List;
import android.text.InputType;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.net.URL;
import java.security.KeyStore;
import java.security.MessageDigest;
import java.security.cert.Certificate;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import javax.net.ssl.HttpsURLConnection;
import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManagerFactory;

/**
 * Festkassa for Android handhelds with a built-in receipt printer (e.g. JP-Q2).
 * Shows the Festkassa web app full screen and lets it print on the built-in printer
 * through the JavaScript bridge "FestkassaApp".
 */
public class MainActivity extends Activity {
    private static final String PREFS = "festkassa";
    private static final String KEY_URL = "serverUrl";
    private static final String KEY_TRUSTED = "trustedCerts";
    static final String KEY_AUTOSTART = "autostart";
    private static final int REQ_CERT = 7;

    private SharedPreferences prefs;
    private WebView web;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final ExecutorService bg = Executors.newSingleThreadExecutor();
    private Printer printer;
    private long lastBack = 0;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        printer = Printer.get();
        printer.setListener(new Printer.Listener() {
            @Override public void onResult(final boolean ok, final String message) {
                ui.post(new Runnable() { @Override public void run() { reportPrint(ok, message); } });
            }
        });
        String fromLink = urlFromIntent(getIntent());
        if (fromLink != null) prefs.edit().putString(KEY_URL, fromLink).apply();
        String url = prefs.getString(KEY_URL, null);
        if (url == null || getIntent().getBooleanExtra("setup", false)) showSetup(null); else open(url);
    }

    /**
     * Old devices (e.g. Android 6) have a built-in web engine that is too old for Festkassa, but an up-to-date Chrome.
     * Then Festkassa runs in Chrome and this app prints in the background (PrintService).
     */
    private void open(String url) {
        startService(new Intent(this, PrintService.class));
        if (useChrome()) {
            // kiosk: Festkassa installed from Chrome as a full-screen app ("Zum Startbildschirm hinzufügen") → open that one
            if (!openInstalledWebApp(url)) openChrome(url);
            finish();
        } else showWeb(url);
    }

    /** Chrome installs web apps as small separate apps ("WebAPK", package org.chromium.webapk.…) that open the page full screen. */
    private String installedWebApp(String url) {
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url + "/"));
            i.addCategory(Intent.CATEGORY_BROWSABLE);
            List<ResolveInfo> list = getPackageManager().queryIntentActivities(i, 0);
            for (ResolveInfo r : list) {
                String pkg = r.activityInfo != null ? r.activityInfo.packageName : null;
                if (pkg != null && pkg.startsWith("org.chromium.webapk")) return pkg;
            }
        } catch (Exception ignored) { }
        return null;
    }

    private boolean openInstalledWebApp(String url) {
        String pkg = installedWebApp(url);
        if (pkg == null) return false;
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url + "/?src=app"));
        i.setPackage(pkg);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(i); return true; } catch (Exception e) { return false; }
    }

    // ------------------------------------------------------------------ certificates (Android 6 does not know the Let's Encrypt roots)
    // Let's Encrypt has two roots: X1 (RSA certificates) and X2 (ECDSA certificates, which Caddy uses by default).
    // Both are installed so Chrome trusts the server whichever chain it sends.
    private static final int[] ROOTS = { R.raw.isrg_root_x1, R.raw.isrg_root_x2 };
    private static final String[] ROOT_NAMES = { "ISRG Root X1 (Let's Encrypt)", "ISRG Root X2 (Let's Encrypt)" };

    private X509Certificate bundledRoot(int res) throws Exception {
        InputStream in = getResources().openRawResource(res);
        try { return (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(in); } finally { in.close(); }
    }

    /** true if Android (system or user certificates) already contains this root */
    private boolean trusted(int idx) {
        try {
            byte[] want = bundledRoot(ROOTS[idx]).getEncoded();
            KeyStore ks = KeyStore.getInstance("AndroidCAStore");
            ks.load(null, null);
            for (Enumeration<String> e = ks.aliases(); e.hasMoreElements(); ) {
                Certificate c = ks.getCertificate(e.nextElement());
                if (c != null && Arrays.equals(c.getEncoded(), want)) return true;
            }
        } catch (Exception ignored) { }
        return false;
    }

    private boolean rootTrusted() { return trusted(0) && trusted(1); }

    /** installs the next missing root; called again after each one until both are there */
    private void installRoot() {
        for (int idx = 0; idx < ROOTS.length; idx++) {
            if (trusted(idx)) continue;
            try {
                Intent i = KeyChain.createInstallIntent();
                i.putExtra(KeyChain.EXTRA_CERTIFICATE, bundledRoot(ROOTS[idx]).getEncoded());
                i.putExtra(KeyChain.EXTRA_NAME, ROOT_NAMES[idx]);
                startActivityForResult(i, REQ_CERT + idx);
            } catch (Exception e) {
                Toast.makeText(this, "Zertifikat konnte nicht installiert werden: " + e.getMessage(), Toast.LENGTH_LONG).show();
            }
            return;
        }
        showSetup(null);
    }

    @Override
    protected void onActivityResult(int req, int result, Intent data) {
        super.onActivityResult(req, result, data);
        if (req != REQ_CERT && req != REQ_CERT + 1) return;
        int idx = req - REQ_CERT;
        if (!trusted(idx)) { showSetup("Zertifikat wurde nicht installiert."); return; }
        if (!rootTrusted()) { installRoot(); return; }
        Toast.makeText(this, "Zertifikate installiert. Bitte Chrome einmal schließen (Beenden erzwingen), damit es sie verwendet.", Toast.LENGTH_LONG).show();
        showSetup(null);
    }

    static int major(String v) { try { return Integer.parseInt(v.split("\\.")[0]); } catch (Exception e) { return 0; } }
    private int pkgMajor(String pkg) { try { return major(getPackageManager().getPackageInfo(pkg, 0).versionName); } catch (Exception e) { return 0; } }
    private int webViewMajor() {
        if (Build.VERSION.SDK_INT >= 26) { android.content.pm.PackageInfo p = WebView.getCurrentWebViewPackage(); if (p != null) return major(p.versionName); }
        return Math.max(pkgMajor("com.google.android.webview"), pkgMajor("com.android.webview"));
    }
    private boolean useChrome() { return webViewMajor() < 80 && pkgMajor("com.android.chrome") >= 80; }

    private void openChrome(String url) {
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url + "/"));
        i.setPackage("com.android.chrome");
        i.putExtra(android.provider.Browser.EXTRA_APPLICATION_ID, getPackageName()); // reuse the same Chrome tab
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { startActivity(i); } catch (Exception e) { i.setPackage(null); try { startActivity(i); } catch (Exception ignored) { } }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String fromLink = urlFromIntent(intent);
        if (fromLink != null) { prefs.edit().putString(KEY_URL, fromLink).apply(); open(fromLink); }
        else if (intent.getBooleanExtra("setup", false)) showSetup(null);
    }

    @Override
    protected void onDestroy() {
        printer.setListener(null); // the printer stays connected for the background print helper
        super.onDestroy();
    }

    private String urlFromIntent(Intent i) {
        if (i == null || i.getData() == null || !"festkassa".equals(i.getData().getScheme())) return null;
        String u = i.getData().getQueryParameter("url");
        return u == null ? null : normalize(u);
    }

    static String normalize(String u) {
        u = u.trim();
        if (u.isEmpty()) return null;
        if (!u.startsWith("http://") && !u.startsWith("https://")) u = "https://" + u;
        while (u.endsWith("/")) u = u.substring(0, u.length() - 1);
        return u;
    }

    private String server() { return prefs.getString(KEY_URL, ""); }

    private int dp(int v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }

    // ------------------------------------------------------------------ setup screen
    private void showSetup(String error) {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(24), dp(32), dp(24), dp(24));
        box.setBackgroundColor(Color.rgb(0xf3, 0xf4, 0xf1));

        TextView title = new TextView(this);
        title.setText("Festkassa");
        title.setTextSize(30);
        title.setTypeface(Typeface.DEFAULT_BOLD);
        title.setTextColor(Color.rgb(0x13, 0x2a, 0x6b));
        box.addView(title);

        TextView info = new TextView(this);
        info.setText("Server-Adresse eingeben (steht in Festkassa unter Verwaltung → Geräte):");
        info.setTextSize(16);
        info.setTextColor(Color.rgb(0x44, 0x40, 0x3c));
        info.setPadding(0, dp(16), 0, dp(8));
        box.addView(info);

        final EditText input = new EditText(this);
        input.setSingleLine(true);
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
        input.setImeOptions(EditorInfo.IME_ACTION_GO);
        String cur = server();
        input.setText(cur.isEmpty() ? "https://" : cur);
        input.setSelection(input.getText().length());
        input.setTextSize(18);
        box.addView(input);

        if (error != null) {
            TextView err = new TextView(this);
            err.setText(error);
            err.setTextColor(Color.rgb(0xb9, 0x1c, 0x1c));
            err.setPadding(0, dp(8), 0, 0);
            box.addView(err);
        }

        Button go = new Button(this);
        go.setText("Verbinden");
        go.setTextSize(18);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(16);
        box.addView(go, lp);

        Button test = new Button(this);
        test.setText("Testdruck");
        box.addView(test, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        test.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View v) {
                Toast.makeText(MainActivity.this, "Drucke …", Toast.LENGTH_SHORT).show();
                printer.print(testPage());
            }
        });

        if (useChrome()) {
            // --- kiosk: full-screen web app + certificate
            TextView kh = new TextView(this);
            kh.setText("Vollbild-App (Kiosk)");
            kh.setTextSize(18);
            kh.setTypeface(Typeface.DEFAULT_BOLD);
            kh.setTextColor(Color.rgb(0x13, 0x2a, 0x6b));
            kh.setPadding(0, dp(24), 0, dp(4));
            box.addView(kh);

            boolean trusted = rootTrusted();
            String webApp = server().isEmpty() ? null : installedWebApp(server());
            TextView st = new TextView(this);
            st.setText((trusted ? "✓ Zertifikate vertraut (ISRG Root X1 + X2)" : "✗ Zertifikat fehlt (" + (trusted(0) ? "" : "X1 ") + (trusted(1) ? "" : "X2") + ") – Chrome zeigt eine Warnung, Installieren als App nicht möglich")
                + "\n" + (webApp != null ? "✓ Vollbild-App installiert – wird automatisch geöffnet"
                    : "✗ Vollbild-App noch nicht installiert: in Festkassa unter Verwaltung → Geräte „Als Vollbild-App installieren“ antippen"));
            st.setTextSize(14);
            st.setTextColor(Color.rgb(0x33, 0x3d, 0x55));
            box.addView(st);

            if (!trusted) {
                Button cert = new Button(this);
                cert.setText("Zertifikat installieren");
                box.addView(cert, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
                cert.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { installRoot(); } });
                TextView ch = new TextView(this);
                ch.setText("Es werden zwei Zertifikate nacheinander installiert – jeweils OK antippen. Android verlangt eine Displaysperre (PIN oder Muster), falls noch keine eingestellt ist. Danach Chrome einmal schließen (Einstellungen → Apps → Chrome → Beenden erzwingen).");
                ch.setTextSize(13);
                ch.setTextColor(Color.GRAY);
                box.addView(ch);
            }

            CheckBox auto = new CheckBox(this);
            auto.setText("Beim Einschalten des Geräts automatisch starten");
            auto.setChecked(prefs.getBoolean(KEY_AUTOSTART, true));
            auto.setOnCheckedChangeListener(new CompoundButton.OnCheckedChangeListener() {
                @Override public void onCheckedChanged(CompoundButton b, boolean on) { prefs.edit().putBoolean(KEY_AUTOSTART, on).apply(); }
            });
            box.addView(auto);
        }

        TextView ver = new TextView(this);
        ver.setText("App " + version() + " · Drucker: " + printer.describe()
            + "\nWeb-Engine " + webViewMajor() + (useChrome() ? " (zu alt) → Anzeige in Chrome " + pkgMajor("com.android.chrome") + ", Druck im Hintergrund" : ""));
        ver.setTextSize(13);
        ver.setTextColor(Color.GRAY);
        ver.setPadding(0, dp(24), 0, 0);
        box.addView(ver);

        final Runnable connect = new Runnable() {
            @Override public void run() {
                String u = normalize(input.getText().toString());
                if (u == null || u.equals("https:") || u.equals("http:")) { showSetup("Bitte eine Adresse eingeben."); return; }
                prefs.edit().putString(KEY_URL, u).apply();
                open(u);
            }
        };
        go.setOnClickListener(new View.OnClickListener() { @Override public void onClick(View v) { connect.run(); } });
        input.setOnEditorActionListener(new TextView.OnEditorActionListener() {
            @Override public boolean onEditorAction(TextView v, int actionId, KeyEvent event) { connect.run(); return true; }
        });

        ScrollView scroll = new ScrollView(this);
        scroll.addView(box);
        if (web != null) { web.destroy(); web = null; }
        setContentView(scroll);
    }

    // ------------------------------------------------------------------ web view
    private void showWeb(String url) {
        if (web == null) {
            WebView.setWebContentsDebuggingEnabled(true);
            web = new WebView(this);
            WebSettings s = web.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setDatabaseEnabled(true);
            s.setMediaPlaybackRequiresUserGesture(false);
            s.setTextZoom(100);
            s.setSupportZoom(false);
            s.setBuiltInZoomControls(false);
            s.setUserAgentString(s.getUserAgentString() + " FestkassaApp/" + version());
            web.addJavascriptInterface(new Bridge(), "FestkassaApp");
            web.setWebViewClient(new Client());
            web.setWebChromeClient(new WebChromeClient());
            web.setDownloadListener(new DownloadListener() {
                @Override public void onDownloadStart(String u, String ua, String cd, String mime, long len) { openExternal(u); }
            });
            setContentView(web);
        }
        web.loadUrl(url + "/");
    }

    private void openExternal(String u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception ignored) { }
    }

    private void showLoadError(String what) {
        if (web == null) return;
        String srv = server();
        String html = "<html><head><meta name='viewport' content='width=device-width'><style>"
            + "body{font-family:sans-serif;background:#f6f1ea;color:#2b211b;padding:24px}"
            + "a{display:block;margin:14px 0;padding:14px;border-radius:10px;text-align:center;text-decoration:none;font-weight:bold}"
            + ".p{background:#7c2d12;color:#fff}.s{background:#e7ded2;color:#2b211b}</style></head><body>"
            + "<h2>Keine Verbindung</h2><p>" + esc(what) + "</p><p style='color:#777'>" + esc(srv) + "</p>"
            + "<a class='p' href='" + esc(srv) + "/'>Nochmal versuchen</a>"
            + "<a class='s' href='festkassa-app:setup'>Server-Adresse ändern</a></body></html>";
        web.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
    }

    private static String esc(String s) {
        return s == null ? "" : s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("'", "&#39;");
    }

    private class Client extends WebViewClient {
        @SuppressWarnings("deprecation")
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            if (url.startsWith("festkassa-app:setup")) { showSetup(null); return true; }
            Uri u = Uri.parse(url);
            Uri srv = Uri.parse(server());
            if (u.getHost() != null && u.getHost().equals(srv.getHost())) return false; // stay in the app
            openExternal(url);
            return true;
        }

        @SuppressWarnings("deprecation")
        @Override
        public void onReceivedError(WebView view, int code, String description, String failingUrl) {
            showLoadError(description);
        }

        /**
         * Old Android versions (before 7.1.1) do not know the Let's Encrypt root certificate.
         * Instead of ignoring the error, we check the server's certificate chain ourselves against the
         * ISRG roots bundled with the app (incl. host name check) and only continue if it is valid.
         */
        @Override
        public void onReceivedSslError(WebView view, final SslErrorHandler handler, final SslError error) {
            final X509Certificate leaf = toX509(error.getCertificate());
            final Uri u = Uri.parse(error.getUrl());
            if (leaf == null || u.getHost() == null) { handler.cancel(); showLoadError("Unbekanntes Zertifikat"); return; }
            final String id;
            try { id = u.getHost() + "|" + sha256(leaf.getEncoded()); } catch (Exception e) { handler.cancel(); return; }
            Set<String> ok = prefs.getStringSet(KEY_TRUSTED, new HashSet<String>());
            if (ok.contains(id)) { handler.proceed(); return; }
            bg.execute(new Runnable() {
                @Override public void run() {
                    final String problem = verifyWithBundledRoots(u.getHost(), u.getPort(), leaf);
                    ui.post(new Runnable() {
                        @Override public void run() {
                            if (problem == null) {
                                Set<String> set = new HashSet<String>(prefs.getStringSet(KEY_TRUSTED, new HashSet<String>()));
                                if (set.size() > 50) set.clear();
                                set.add(id);
                                prefs.edit().putStringSet(KEY_TRUSTED, set).apply();
                                handler.proceed();
                            } else {
                                handler.cancel();
                                showLoadError("Das Zertifikat des Servers ist ungültig (" + problem + ").");
                            }
                        }
                    });
                }
            });
        }
    }

    private static X509Certificate toX509(SslCertificate sc) {
        if (sc == null) return null;
        try {
            Bundle b = SslCertificate.saveState(sc);
            byte[] bytes = b.getByteArray("x509-certificate");
            if (bytes == null) return null;
            return (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(bytes));
        } catch (Exception e) {
            return null;
        }
    }

    private static String sha256(byte[] data) throws Exception {
        byte[] d = MessageDigest.getInstance("SHA-256").digest(data);
        StringBuilder sb = new StringBuilder();
        for (byte x : d) sb.append(String.format("%02x", x));
        return sb.toString();
    }

    /** returns null if the server presents exactly this certificate with a valid chain to a bundled root, else the reason */
    private String verifyWithBundledRoots(String host, int port, X509Certificate leaf) {
        HttpsURLConnection c = null;
        try {
            KeyStore ks = KeyStore.getInstance(KeyStore.getDefaultType());
            ks.load(null, null);
            CertificateFactory cf = CertificateFactory.getInstance("X.509");
            int[] roots = { R.raw.isrg_root_x1, R.raw.isrg_root_x2 };
            for (int i = 0; i < roots.length; i++) {
                InputStream in = getResources().openRawResource(roots[i]);
                try { ks.setCertificateEntry("root" + i, cf.generateCertificate(in)); } finally { in.close(); }
            }
            TrustManagerFactory tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
            tmf.init(ks);
            SSLContext ctx = SSLContext.getInstance("TLS");
            ctx.init(null, tmf.getTrustManagers(), null);
            URL url = new URL("https://" + host + (port > 0 ? ":" + port : "") + "/");
            c = (HttpsURLConnection) url.openConnection();
            c.setSSLSocketFactory(ctx.getSocketFactory()); // default host name verifier stays active
            c.setConnectTimeout(15000);
            c.setReadTimeout(15000);
            c.setRequestMethod("HEAD");
            c.connect();
            Certificate[] chain = c.getServerCertificates();
            if (chain.length == 0 || !Arrays.equals(chain[0].getEncoded(), leaf.getEncoded())) return "anderes Zertifikat";
            return null;
        } catch (Exception e) {
            return e.getClass().getSimpleName() + (e.getMessage() != null ? ": " + e.getMessage() : "");
        } finally {
            if (c != null) c.disconnect();
        }
    }

    // ------------------------------------------------------------------ printing
    private static byte[] testPage() {
        String t = "\u001b@\u001ba\u0001\u001bE\u0001Festkassa\u001bE\u0000\nTestdruck OK\n--------------------------------\nWenn du das lesen kannst,\nfunktioniert der Drucker.\n\n\n\n";
        try { return t.getBytes("US-ASCII"); } catch (Exception e) { return new byte[0]; }
    }

    private void reportPrint(boolean ok, String message) {
        if (web == null) { Toast.makeText(this, ok ? "Gedruckt ✓" : "Druckfehler: " + message, ok ? Toast.LENGTH_SHORT : Toast.LENGTH_LONG).show(); return; }
        if (!ok) Toast.makeText(this, "Druckfehler: " + message, Toast.LENGTH_LONG).show();
        web.evaluateJavascript("window.festkassaPrintResult && window.festkassaPrintResult(" + ok + "," + JSONObject.quote(message == null ? "" : message) + ")", null);
    }

    private String version() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }

    /** JavaScript bridge: window.FestkassaApp in the web app */
    private class Bridge {
        @JavascriptInterface
        public void print(String base64) {
            try { printer.print(Base64.decode(base64, Base64.DEFAULT)); }
            catch (IllegalArgumentException e) { printer.fail("Ungültige Druckdaten"); }
        }

        @JavascriptInterface
        public String info() {
            try {
                JSONObject o = new JSONObject();
                o.put("version", version());
                o.put("printer", printer.describe());
                o.put("server", server());
                return o.toString();
            } catch (Exception e) {
                return "{}";
            }
        }

        @JavascriptInterface
        public void setup() {
            ui.post(new Runnable() { @Override public void run() { showSetup(null); } });
        }
    }

    // ------------------------------------------------------------------ back button: don't leave the register by accident
    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) { web.goBack(); return; }
        long now = System.currentTimeMillis();
        if (now - lastBack < 2000) { super.onBackPressed(); return; }
        lastBack = now;
        Toast.makeText(this, "Zum Beenden nochmal Zurück drücken", Toast.LENGTH_SHORT).show();
    }
}
