package com.mibrowser

import android.content.Context
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey
import org.json.JSONObject

/** Datos de autorrelleno guardados cifrados (Android Keystore). */
class ProfileStore(ctx: Context) {
    private val prefs = EncryptedSharedPreferences.create(
        ctx, "profile", MasterKey.Builder(ctx).setKeyScheme(MasterKey.KeyScheme.AES256_GCM).build(),
        EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
        EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM)

    companion object {
        val FIELDS = linkedMapOf(
            "given-name" to "Nombre", "family-name" to "Apellidos", "email" to "Correo", "tel" to "Teléfono",
            "street-address" to "Dirección", "address-level2" to "Ciudad", "address-level1" to "Provincia",
            "postal-code" to "Código postal", "country-name" to "País", "organization" to "Empresa")
    }
    fun get(k: String) = prefs.getString(k, "") ?: ""
    fun set(k: String, v: String) = prefs.edit().putString(k, v).apply()
    fun toJson(): String = JSONObject().also { o -> FIELDS.keys.forEach { k -> get(k).takeIf { it.isNotBlank() }?.let { o.put(k, it) } } }.toString()
}
