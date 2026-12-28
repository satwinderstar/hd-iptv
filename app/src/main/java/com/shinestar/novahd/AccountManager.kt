package com.shinestar.novahd

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

class AccountManager(context: Context) {

    private val storage = SecureStorage(context)
    private val accountsKey = "nova_accounts_json"

    fun getAccounts(): JSONArray {
        val raw = storage.getDecrypted(accountsKey, "[]")
        return try {
            JSONArray(raw)
        } catch (e: Exception) {
            JSONArray()
        }
    }

    fun saveAccount(id: String?, name: String, url: String, username: String, password: String): Boolean {
        return try {
            val list = getAccounts()
            val updated = JSONArray()
            val targetId = if (id.isNullOrBlank()) UUID.randomUUID().toString() else id
            var replaced = false

            for (i in 0 until list.length()) {
                val obj = list.getJSONObject(i)
                if (obj.optString("id") == targetId) {
                    updated.put(buildAccountObject(targetId, name, url, username, password))
                    replaced = true
                } else {
                    updated.put(obj)
                }
            }
            if (!replaced) {
                updated.put(buildAccountObject(targetId, name, url, username, password))
            }
            storage.saveEncrypted(accountsKey, updated.toString())
            true
        } catch (e: Exception) {
            false
        }
    }

    fun deleteAccount(id: String): Boolean {
        return try {
            val list = getAccounts()
            val updated = JSONArray()
            for (i in 0 until list.length()) {
                val obj = list.getJSONObject(i)
                if (obj.optString("id") != id) {
                    updated.put(obj)
                }
            }
            storage.saveEncrypted(accountsKey, updated.toString())
            true
        } catch (e: Exception) {
            false
        }
    }

    private fun buildAccountObject(
        id: String,
        name: String,
        url: String,
        username: String,
        password: String
    ): JSONObject {
        return JSONObject().apply {
            put("id", id)
            put("name", name)
            put("url", url)
            put("username", username)
            put("password", password)
        }
    }
}
