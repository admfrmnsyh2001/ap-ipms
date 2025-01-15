package com.lumbatech.androidhead

import android.annotation.SuppressLint
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.net.http.SslError
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.MotionEvent
import android.view.View
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.SslErrorHandler
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import java.util.Date

class MainActivity : AppCompatActivity() {
    private val TAG = this::class.java.simpleName
    private lateinit var webView: WebView
    private val blankUrl = "file:///android_asset/index.html"
    private var startUrl: String? = null
    private var currentUrl: String? = null
    private lateinit var sharedPreferences: SharedPreferences
    private var clickCount = 0
    private var lastClickTime: Date? = null
    private var running = true

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        setImmersive()

        if (Build.VERSION.SDK_INT >= 34) {
            overrideActivityTransition(OVERRIDE_TRANSITION_OPEN, 0, 0)
            overrideActivityTransition(OVERRIDE_TRANSITION_CLOSE, 0, 0)
        } else {
            overridePendingTransition(0, 0)
        }

        sharedPreferences = getSharedPreferences("AppPrefs", MODE_PRIVATE)

        startUrl = sharedPreferences.getString("START_URL", "No URL set")

        prepareWebView()
    }

    @SuppressLint("SetJavaScriptEnabled", "ClickableViewAccessibility")
    private fun prepareWebView() {
        webView = findViewById<WebView>(R.id.webView)

        webView.settings.javaScriptEnabled = true

        webView.setOnTouchListener { v, event ->
            if (event.action == MotionEvent.ACTION_DOWN) {
                val now = Date()

                clickCount++
                if ((lastClickTime != null) && (now.time - lastClickTime!!.time > 1000)) {
                    clickCount = 1
                }
                lastClickTime = now

                if (clickCount >= 5) {
                    openConfig()
                    clickCount = 0
                    lastClickTime = null
                }
            }
            false
        }

        webView.addJavascriptInterface(WebHeadInterface(this), "webhead")

        webView.webViewClient = object : WebViewClient() {
            @SuppressLint("WebViewClientOnReceivedSslError")
            override fun onReceivedSslError(
                view: WebView?, handler: SslErrorHandler?, error: SslError?
            ) {
                handler?.proceed()  // Allow loading despite SSL errors
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                Log.d(TAG, "page start: $url")
                currentUrl = url
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.url.toString() != currentUrl) {
                    return
                }

                Log.d(TAG, "received err ${error?.errorCode} ${error?.description}")
                loadStartUrl(5000)
            }
        }
    }

    override fun onStart() {
        super.onStart()

        Log.d(TAG, "starting")
        running = true
        if (startUrl != currentUrl) {
            loadStartUrl(1000)
        }
    }

    override fun onStop() {
        super.onStop()

        Log.d(TAG, "stopping")
        running = false
    }

    fun openConfig() {
        Log.d(TAG, "open config...")
        val intent = Intent(this, ConfigActivity::class.java)
        startActivity(intent)
    }

    private fun loadStartUrl(delayMillis: Long) {
        Log.d(TAG, "loading...")
        webView.loadUrl(blankUrl)

        if (!running) {
            return
        }

        if (startUrl == null) {
            return
        }

        Handler(Looper.getMainLooper()).postDelayed({
            Log.d(TAG, "try loading...")
            webView.loadUrl(startUrl.toString())
        }, delayMillis)
    }

    private fun setImmersive() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            val windowInsetsController = window.insetsController
            if (windowInsetsController != null) {
                windowInsetsController.hide(WindowInsets.Type.systemBars())
                windowInsetsController.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            window.decorView.systemUiVisibility = (
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    )
        }
    }
}
