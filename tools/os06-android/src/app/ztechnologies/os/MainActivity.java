package app.ztechnologies.os;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.CookieManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String LOCAL = "https://appassets.androidplatform.net/assets/index.html";
    private static final String HOST = "appassets.androidplatform.net";
    private WebView screen;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        try { screen = new WebView(this); }
        catch (RuntimeException unavailable) {
            new android.app.AlertDialog.Builder(this)
                .setMessage("Update or enable Android System WebView, or use the browser edition.")
                .setPositiveButton("Open browser edition", (dialog, item) -> {
                    openWeb(Uri.parse("https://samltf2026-svg.github.io/-zTECHNOLOGIES-/os/workspace/")); finish();
                }).setNegativeButton("Close", (dialog, item) -> finish())
                .setOnCancelListener(dialog -> finish()).show();
            return;
        }
        screen.setBackgroundColor(Color.rgb(17, 17, 17));
        WebSettings settings = screen.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setUseWideViewPort(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (android.os.Build.VERSION.SDK_INT >= 26) settings.setSafeBrowsingEnabled(true); // SafeBrowsing setting needs API 26; app minSdk is 24
        CookieManager.getInstance().setAcceptThirdPartyCookies(screen, false);
        screen.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!HOST.equals(url.getHost())) return null;
                if ("https".equals(url.getScheme()) && "GET".equals(request.getMethod())) {
                    String path = url.getPath();
                    String takes = "/assets/";
                    if (path == null || !path.startsWith(takes)) return null;
                    String name = path.substring(takes.length());
                    if (name.isEmpty() || name.startsWith("/") || name.contains("\\") || name.contains("/../") || name.endsWith("/..") || name.equals("..")) return null;
                    String mime;
                    if (name.endsWith(".html")) mime = "text/html";
                    else if (name.endsWith(".css")) mime = "text/css";
                    else if (name.endsWith(".js")) mime = "text/javascript";
                    else if (name.endsWith(".json")) mime = "application/json";
                    else if (name.endsWith(".webmanifest")) mime = "application/manifest+json";
                    else if (name.endsWith(".png")) mime = "image/png";
                    else if (name.endsWith(".jpg") || name.endsWith(".jpeg")) mime = "image/jpeg";
                    else if (name.endsWith(".webp")) mime = "image/webp";
                    else if (name.endsWith(".svg")) mime = "image/svg+xml";
                    else if (name.endsWith(".txt")) mime = "text/plain";
                    else return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", Collections.emptyMap(), null);
                    try {
                        return new WebResourceResponse(mime, mime.startsWith("image/") ? null : "UTF-8", 200, "OK",
                            Collections.singletonMap("Cache-Control", "no-store"), getAssets().open(name));
                    } catch (IOException | RuntimeException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", Collections.emptyMap(), null);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!request.isForMainFrame()) return !"https".equals(url.getScheme()) && !"about:blank".equals(url.toString());
                if (HOST.equals(url.getHost()) && "https".equals(url.getScheme())) return false;
                if (LOCAL.equals(url.toString())) return false;
                if (request.hasGesture()) openWeb(url);
                return true;
            }
        });
        screen.setDownloadListener((url, agent, disposition, mime, length) -> openWeb(Uri.parse(url)));
        setContentView(screen);
        if (state == null || screen.restoreState(state) == null) screen.loadUrl(LOCAL);
    }

    private void openWeb(Uri uri) {
        if (!"https".equals(uri.getScheme()) || uri.getHost() == null || HOST.equals(uri.getHost())) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE)); }
        catch (ActivityNotFoundException unavailable) { Toast.makeText(this, "No browser available", Toast.LENGTH_SHORT).show(); }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        if (screen != null) screen.saveState(state);
    }
    @Override protected void onDestroy() {
        if (screen != null) {
            if (screen.getParent() instanceof android.view.ViewGroup)
                ((android.view.ViewGroup) screen.getParent()).removeView(screen);
            screen.destroy();
        }
        super.onDestroy();
    }
}
