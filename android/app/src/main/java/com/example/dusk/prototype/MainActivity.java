package com.example.dusk.prototype;

import android.view.View;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void load() {
        registerPlugin(DuskMapsConfigPlugin.class);
        super.load();
        getOnBackPressedDispatcher().addCallback(this, new androidx.activity.OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                getBridge().getWebView().evaluateJavascript(
                    "Boolean(window.__duskHandleBack && window.__duskHandleBack())", handled -> {
                        if (!"true".equals(handled)) {
                            setEnabled(false);
                            getOnBackPressedDispatcher().onBackPressed();
                            setEnabled(true);
                        }
                    });
            }
        });
        if (getBridge().getWebView().getParent() instanceof View parent) {
            parent.setBackgroundColor(0xFF111014);
        }
    }
}
