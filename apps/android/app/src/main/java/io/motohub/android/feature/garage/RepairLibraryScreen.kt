package io.motohub.android.feature.garage

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView

private const val REPAIR_LIBRARY_URL = "file:///android_asset/repair/index.html#home"

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun RepairLibraryScreen(onBack: () -> Unit) {
    val currentOnBack = rememberUpdatedState(onBack)
    val context = LocalContext.current
    val webView = remember {
        WebView.setWebContentsDebuggingEnabled(false)
        WebView(context).apply {
            setBackgroundColor(Color.rgb(11, 13, 9))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = false
            settings.allowContentAccess = false
            settings.allowFileAccess = true
            settings.blockNetworkLoads = true
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView,
                    request: WebResourceRequest
                ): Boolean {
                    return when (request.url.scheme) {
                        "motohub" -> {
                            currentOnBack.value()
                            true
                        }
                        "http", "https" -> {
                            context.startActivity(Intent(Intent.ACTION_VIEW, request.url))
                            true
                        }
                        else -> false
                    }
                }
            }
            loadUrl(REPAIR_LIBRARY_URL)
        }
    }

    BackHandler {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            currentOnBack.value()
        }
    }

    DisposableEffect(webView) {
        onDispose {
            webView.stopLoading()
            webView.destroy()
        }
    }

    AndroidView(
        factory = { webView },
        modifier = Modifier
            .fillMaxSize()
            .windowInsetsPadding(WindowInsets.safeDrawing)
    )
}
