package at.festkassa.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

/** After switching the handheld on: start the print helper and open Festkassa (kiosk), unless switched off in the app. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        SharedPreferences p = ctx.getSharedPreferences("festkassa", Context.MODE_PRIVATE);
        if (p.getString("serverUrl", null) == null) return;
        try { ctx.startService(new Intent(ctx, PrintService.class)); } catch (Exception ignored) { }
        if (!p.getBoolean(MainActivity.KEY_AUTOSTART, true)) return;
        Intent i = new Intent(ctx, MainActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try { ctx.startActivity(i); } catch (Exception ignored) { }
    }
}
