package com.lumbatech.androidhead

import android.webkit.JavascriptInterface

class WebHeadInterface(val activity: MainActivity) {
    private val TAG = this::class.java.simpleName

    @JavascriptInterface
    fun configure() {
        activity.openConfig()
    }
}
