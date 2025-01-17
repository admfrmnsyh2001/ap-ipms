package com.lumbatech.androidhead

import android.content.Intent
import android.content.SharedPreferences
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.EditText
import androidx.appcompat.app.AppCompatActivity

class ConfigActivity : AppCompatActivity() {
    private val TAG = this::class.java.simpleName

    private lateinit var sharedPreferences: SharedPreferences
    private lateinit var editor: SharedPreferences.Editor

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        Log.d(TAG, "created")

        setContentView(R.layout.activity_config)

        val etStartUrl = findViewById<EditText>(R.id.etStartUrl)
        val btnSaveUrl = findViewById<Button>(R.id.btnSaveUrl)

        sharedPreferences = getSharedPreferences("AppPrefs", MODE_PRIVATE)
        editor = sharedPreferences.edit()

        val savedUrl = sharedPreferences.getString("START_URL", "")
        etStartUrl.setText(savedUrl)

        btnSaveUrl.setOnClickListener {
            val startUrl = etStartUrl.text.toString()
            editor.putString("START_URL", startUrl)
            editor.apply()

            val intent = Intent(this, MainActivity::class.java)
            startActivity(intent)
        }

        if (Build.VERSION.SDK_INT >= 34) {
            overrideActivityTransition(OVERRIDE_TRANSITION_OPEN, 0, 0)
            overrideActivityTransition(OVERRIDE_TRANSITION_CLOSE, 0, 0)
        } else {
            overridePendingTransition(0, 0)
        }
    }
}
