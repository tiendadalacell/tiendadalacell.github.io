package com.dalacell.app;

import android.app.Activity;
import android.app.ActivityManager;
import android.content.Context;
import android.os.Build;
import android.os.Bundle;
import java.util.List;

/** Cierra toda la aplicación cuando la página pide "Salir". */
public class Salir extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        try {
            if (Build.VERSION.SDK_INT >= 21) {
                ActivityManager am = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
                List<ActivityManager.AppTask> tareas = am.getAppTasks();
                for (ActivityManager.AppTask t : tareas) t.finishAndRemoveTask();
            }
        } catch (Exception ignored) { }
        if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask(); else finish();
    }
}
