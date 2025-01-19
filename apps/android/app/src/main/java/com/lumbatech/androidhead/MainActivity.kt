package com.lumbatech.androidhead

import android.annotation.SuppressLint
import android.app.PendingIntent
import android.content.Intent
import android.content.IntentFilter
import android.content.SharedPreferences
import android.graphics.Bitmap
import android.net.http.SslError
import android.nfc.NfcAdapter
import android.nfc.Tag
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
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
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
    private var nfcAdapter: NfcAdapter? = null
    private var pendingIntent: PendingIntent? = null

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        Log.d(TAG, "on create")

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

        startUrl = sharedPreferences.getString("START_URL", "")
        if (startUrl == "") {
            startUrl = "invalid-page"
        }

        prepareWebView()

        nfcAdapter = NfcAdapter.getDefaultAdapter(this)

        if (nfcAdapter == null) {
            Log.e(TAG, "nfc not supported")
            return
        }

        pendingIntent = PendingIntent.getActivity(
            this,
            0,
            Intent(this, javaClass).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_MUTABLE
        )

        Log.d(TAG, "nfc supported")
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack() // Kembali ke halaman sebelumnya di WebView
        } else {
            super.onBackPressed() // Keluar dari activity
        }
    }

//    override fun onDestroy() {
//        webView.stopLoading()
//        webView.loadUrl("about:blank")
//        webView.clearHistory()
//        webView.removeAllViews()
//        webView.destroyDrawingCache()
//        webView.removeJavascriptInterface("webhead");
//        webView.destroy()
//
//        super.onDestroy()
//    }

    @SuppressLint("SetJavaScriptEnabled", "ClickableViewAccessibility")
    private fun prepareWebView() {
        webView = findViewById(R.id.webView)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.webChromeClient = WebChromeClient()

        webView.setOnTouchListener { _, event ->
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

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)

                Log.d(TAG, "page finished")

                view?.post {
                    view.evaluateJavascript("window.nfcTagCallback = () => undefined;", null)
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()

        Log.d(TAG, "on start")
        running = true
        if (startUrl != currentUrl) {
            loadStartUrl(1000)
        }
    }

    override fun onResume() {
        super.onResume()

        Log.d(TAG, "on resume")

        val intentFilters = arrayOf(
            IntentFilter(NfcAdapter.ACTION_NDEF_DISCOVERED),
            IntentFilter(NfcAdapter.ACTION_TAG_DISCOVERED),
            IntentFilter(NfcAdapter.ACTION_TECH_DISCOVERED)
        )

        nfcAdapter?.enableForegroundDispatch(this, pendingIntent, intentFilters, null)
    }

    override fun onPause() {
        super.onPause()
        Log.d(TAG, "on pause")

        nfcAdapter?.disableForegroundDispatch(this)
    }

    override fun onStop() {
        super.onStop()

        Log.d(TAG, "on stop")
        running = false
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)

        Log.d(TAG, "new intent ${intent.action}")

        if (intent.action != NfcAdapter.ACTION_TAG_DISCOVERED) {
            return

        }

        Log.d(TAG, "tag discovered")
        val tag = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            intent.getParcelableExtra(NfcAdapter.EXTRA_TAG, Tag::class.java)
        } else {
            intent.getParcelableExtra(NfcAdapter.EXTRA_TAG)
        }

        tag?.id?.let {
            val tagValue = bytesToHex(it)
            Log.d(TAG,"nfc tag $tagValue")
            Toast.makeText(this, "NFC tag detected: $tagValue", Toast.LENGTH_SHORT).show()

            webView.post {
                webView.evaluateJavascript("window.nfcTagCallback('$tagValue');", null)
            }
        }
    }

    private fun bytesToHex(bytes: ByteArray): String {
        val hex = StringBuilder()
        for (b in bytes) {
            hex.append(String.format("%02X", b))
        }
        return hex.toString()
    }

    fun openConfig() {
        Log.d(TAG, "open config...")
        val intent = Intent(this, ConfigActivity::class.java)
        startActivity(intent)
    }

    private fun loadStartUrl(delayMillis: Long) {
        Log.d(TAG, "load url...")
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
