package com.shinestar.novahd

import android.app.Activity
import android.content.Intent
import android.webkit.JavascriptInterface
import android.widget.Toast

class NovaBridge(private val activity: Activity) {

    private val accountManager = AccountManager(activity)

    @JavascriptInterface
    fun openPlayer(streamUrl: String, title: String) {
        if (streamUrl.isBlank()) {
            showToast("Invalid stream URL")
            return
        }
        val intent = Intent(activity, PlayerActivity::class.java).apply {
            putExtra("STREAM_URL", streamUrl.trim())
            putExtra("STREAM_TITLE", title.ifBlank { "NOVA HD Stream" })
        }
        activity.startActivity(intent)
    }

    @JavascriptInterface
    fun getAccounts(): String {
        return accountManager.getAccounts().toString()
    }

    @JavascriptInterface
    fun saveAccount(id: String, name: String, url: String, username: String, password: String): Boolean {
        val ok = accountManager.saveAccount(id, name, url, username, password)
        if (ok) showToast("Account saved securely")
        return ok
    }

    @JavascriptInterface
    fun deleteAccount(id: String): Boolean {
        val ok = accountManager.deleteAccount(id)
        if (ok) showToast("Account deleted")
        return ok
    }

    @JavascriptInterface
    fun showToast(message: String) {
        activity.runOnUiThread {
            Toast.makeText(activity, message, Toast.LENGTH_SHORT).show()
        }
    }
}
