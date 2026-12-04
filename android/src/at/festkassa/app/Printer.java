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
    /** the built-in printer silently drops an idle Bluetooth connection; writing into it then "succeeds" but nothing prints */
    private static final long IDLE_RECONNECT_MS = 15000;

    private void send(byte[] data) throws Exception {
        if (socket != null && System.currentTimeMillis() - lastUse > IDLE_RECONNECT_MS) { closeQuietly(); Thread.sleep(300); }
        connect();
        // send in small pieces and give the printer time to print the lines, so its small buffer never overflows
        // (an overflowing buffer loses whole vouchers without any error)
        int chunk = 256;
        for (int i = 0; i < data.length; i += chunk) {
            int n = Math.min(chunk, data.length - i);
            out.write(data, i, n);
            out.flush();
            int lines = 0;
            for (int k = i; k < i + n; k++) if (data[k] == 0x0a) lines++;
            Thread.sleep(Math.max(20, lines * 35));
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
