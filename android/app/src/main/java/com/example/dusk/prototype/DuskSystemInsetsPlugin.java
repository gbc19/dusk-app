package com.example.dusk.prototype;

import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Read-only UI geometry. Does not consume insets or alter system bars or map views. */
@CapacitorPlugin(name = "DuskSystemInsets")
public class DuskSystemInsetsPlugin extends Plugin {
    @PluginMethod
    public void getInsets(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            WindowInsetsCompat window = ViewCompat.getRootWindowInsets(getActivity().getWindow().getDecorView());
            if (window == null) {
                call.reject("Window insets are not available yet");
                return;
            }
            Insets bars = window.getInsets(WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout());
            float density = getContext().getResources().getDisplayMetrics().density;
            JSObject result = new JSObject();
            result.put("top", bars.top / density);
            call.resolve(result);
        });
    }
}
