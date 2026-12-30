package com.dalacell.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Al encender el teléfono o actualizar la app, vuelve a quedar listo para recibir llamadas.
 *  © 2026 Bryan Hernández Chaves · DALACELL STORE. Todos los derechos reservados. */
public class TimbreArranque extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) { Timbre.encender(c); }
}
