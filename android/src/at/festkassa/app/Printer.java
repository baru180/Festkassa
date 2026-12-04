package at.festkassa.app;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothClass;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;

import java.io.IOException;
import java.io.OutputStream;
import java.lang.reflect.Method;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * The built-in receipt printer of handhelds like the JP-Q2 shows up as a paired Bluetooth device
 * (e.g. "IposPrinter" / "InnerPrinter") that understands ESC/POS. Festkassa already produces ESC/POS,
 * so we only pass the bytes on. Jobs run one after another on a background thread.
 */
class Printer {
    interface Listener { void onResult(boolean ok, String message); }

    private static final UUID SPP = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private final ExecutorService queue = Executors.newSingleThreadExecutor();
    private final Listener listener; // unused for the shared instance, see listenerRef
    private BluetoothSocket socket;
    private OutputStream out;
    private String connectedName;

    private static Printer shared;
    /** one printer connection for the whole app (screen and background print helper) */
    static synchronized Printer get() { if (shared == null) shared = new Printer(null); return shared; }
    private volatile Listener listenerRef;
    void setListener(Listener l) { listenerRef = l; }

    Printer(Listener listener) { this.listener = listener; this.listenerRef = listener; }

    /** print and wait for the result; returns null on success, otherwise the error message */
    String printSync(final byte[] data) {
        try {
            return queue.submit(new java.util.concurrent.Callable<String>() {
                @Override public String call() {
                    try { send(data); return null; }
                    catch (Exception first) {
                        closeQuietly();
                        try { send(data); return null; } catch (Exception e) { closeQuietly(); return message(e); }
                    }
                }
            }).get(60, java.util.concurrent.TimeUnit.SECONDS);
        } catch (Exception e) {
            return "Zeitüberschreitung beim Drucken";
        }
    }

    void print(final byte[] data) {
        queue.execute(new Runnable() {
            @Override public void run() {
                try {
                    send(data);
                } catch (Exception first) {
                    closeQuietly(); // connection may have dropped – reconnect once
                    try { send(data); }
                    catch (Exception e) { closeQuietly(); report(false, message(e)); return; }
                }
                report(true, "");
            }
        });
    }

    void fail(String msg) { report(false, msg); }
    private void report(boolean ok, String msg) { Listener l = listenerRef; if (l != null) l.onResult(ok, msg); }

    void close() {
        queue.execute(new Runnable() { @Override public void run() { closeQuietly(); } });
    }

    /** name of the printer that will be used, for the info screen */
    String describe() {
        try {
            BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
            if (a == null) return "kein Bluetooth";
            if (!a.isEnabled()) return "Bluetooth aus";
            BluetoothDevice d = find(a);
            return d == null ? "keiner gefunden" : name(d);
        } catch (Exception e) {
            return "?";
        }
    }

    private long lastUse = 0;
    private long doneAt = 0;       // estimated time when the printer has printed everything sent so far
    private boolean big = false;   // double-size text is active (those lines take twice as long)
    private static final long LINE_MS = 90;   // one normal text line on the 58 mm printer (measured ~12 lines/s, with margin)
    private static final long LEAD_MS = 1000; // allowed head start ≈ 11 lines ≈ 400 bytes, well below the printer's memory
    /** the built-in printer silently drops an idle Bluetooth connection; writing into it then "succeeds" but nothing prints */
    private static final long IDLE_RECONNECT_MS = 15000;

    private void send(byte[] data) throws Exception {
        if (socket != null && System.currentTimeMillis() - lastUse > IDLE_RECONNECT_MS) { closeQuietly(); Thread.sleep(300); }
        connect();
        // The built-in printer has a very small memory and no working flow control: bytes sent while it is full are
        // simply dropped (lost letters, a lost ESC byte → wrong text size, missing vouchers). So we estimate how long
        // each line takes to print and never run more than about a dozen lines ahead of the print head.
        int chunk = 64;
        for (int i = 0; i < data.length; i += chunk) {
            int n = Math.min(chunk, data.length - i);
            long cost = 0;
            for (int k = i; k < i + n; k++) {
                int c = data[k] & 0xff;
                if (c == 0x1d && k + 2 < data.length && (data[k + 1] & 0xff) == 0x21) big = data[k + 2] != 0; // GS ! n = text size
                if (c == 0x0a) cost += big ? 2 * LINE_MS : LINE_MS;
                if (c == 0x1b && k + 2 < data.length && (data[k + 1] & 0xff) == 0x64) cost += (data[k + 2] & 0xff) * LINE_MS; // ESC d n = feed n lines
            }
            long now = System.currentTimeMillis();
            doneAt = Math.max(doneAt, now) + cost + n / 4; // + a little for the bytes themselves
            long ahead = doneAt - now;
            if (ahead > LEAD_MS) Thread.sleep(ahead - LEAD_MS);
            out.write(data, i, n);
            out.flush();
        }
        lastUse = System.currentTimeMillis();
    }

    private void connect() throws Exception {
        if (socket != null && socket.isConnected() && out != null) return;
        closeQuietly();
        BluetoothAdapter a = BluetoothAdapter.getDefaultAdapter();
        if (a == null) throw new IOException("Dieses Gerät hat kein Bluetooth");
        if (!a.isEnabled()) {
            a.enable(); // the built-in printer is reached via Bluetooth
            for (int i = 0; i < 50 && !a.isEnabled(); i++) Thread.sleep(100);
            if (!a.isEnabled()) throw new IOException("Bluetooth ist ausgeschaltet");
        }
        BluetoothDevice d = find(a);
        if (d == null) throw new IOException("Kein Drucker gekoppelt (Bluetooth-Einstellungen: IposPrinter / InnerPrinter)");
        a.cancelDiscovery();
        BluetoothSocket s = null;
        Exception last = null;
        try { s = d.createRfcommSocketToServiceRecord(SPP); s.connect(); }
        catch (Exception e) { last = e; try { if (s != null) s.close(); } catch (Exception ignored) { } s = null; }
        if (s == null) {
            try { s = d.createInsecureRfcommSocketToServiceRecord(SPP); s.connect(); last = null; }
            catch (Exception e) { last = e; try { if (s != null) s.close(); } catch (Exception ignored) { } s = null; }
        }
        if (s == null) { // some built-in printers only answer on channel 1
            try {
                Method m = d.getClass().getMethod("createRfcommSocket", int.class);
                s = (BluetoothSocket) m.invoke(d, 1);
                s.connect();
                last = null;
            } catch (Exception e) { last = e; try { if (s != null) s.close(); } catch (Exception ignored) { } s = null; }
        }
        if (s == null) throw new IOException("Drucker „" + name(d) + "“ antwortet nicht" + (last != null && last.getMessage() != null ? " (" + last.getMessage() + ")" : ""));
        socket = s;
        out = s.getOutputStream();
        connectedName = name(d);
    }

    private static BluetoothDevice find(BluetoothAdapter a) {
        Set<BluetoothDevice> bonded = a.getBondedDevices();
        if (bonded == null) return null;
        BluetoothDevice byClass = null, byAddress = null;
        for (BluetoothDevice d : bonded) {
            String n = name(d).toLowerCase(Locale.ROOT);
            if (n.contains("ipos") || n.contains("inner") || n.contains("printer") || n.contains("drucker") || n.contains("pos")) return d;
            if ("00:11:22:33:44:55".equals(d.getAddress())) byAddress = d;
            BluetoothClass c = d.getBluetoothClass();
            if (c != null && c.getMajorDeviceClass() == BluetoothClass.Device.Major.IMAGING) byClass = d;
        }
        return byAddress != null ? byAddress : byClass;
    }

    private static String name(BluetoothDevice d) {
        String n = d.getName();
        return n == null ? d.getAddress() : n;
    }

    private void closeQuietly() {
        try { if (out != null) out.close(); } catch (Exception ignored) { }
        try { if (socket != null) socket.close(); } catch (Exception ignored) { }
        out = null;
        socket = null;
    }

    private static String message(Exception e) {
        return e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName();
    }
}
