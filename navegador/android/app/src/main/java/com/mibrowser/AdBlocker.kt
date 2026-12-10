package com.mibrowser

import android.content.Context
import android.net.Uri

/** Mismo algoritmo que shared/blocker.js: lista de dominios + rutas tipicas de terceros. */
class AdBlocker(ctx: Context) {
    private val domains: Set<String> = ctx.assets.open("blocklist.txt").bufferedReader().useLines { ls ->
        ls.map { it.trim().lowercase() }.filter { it.isNotEmpty() && !it.startsWith("#") }.toHashSet()
    }
    private val paths = listOf("/ad/", "/ads/", "/adserver", "/banner/", "/banners/", "/pagead/", "/track/", "/tracking/", "/pixel")
    private val trackingParams = listOf("utm_", "fbclid", "gclid")
    var blockedCount = 0; private set

    private fun hostMatches(host: String): Boolean {
        val p = host.split('.')
        for (i in 0 until p.size - 1) if (p.subList(i, p.size).joinToString(".") in domains) return true
        return false
    }
    private fun reg(host: String) = host.split('.').takeLast(2).joinToString(".")

    fun shouldBlock(url: Uri, pageUrl: String?): Boolean {
        val host = url.host?.lowercase() ?: return false
        if (url.scheme != "http" && url.scheme != "https") return false
        var block = hostMatches(host)
        if (!block && pageUrl != null) {
            val pageHost = Uri.parse(pageUrl).host?.lowercase()
            if (pageHost != null && reg(pageHost) != reg(host)) {
                val path = url.path.orEmpty().lowercase()
                block = paths.any { path.contains(it) } || trackingParams.any { url.query.orEmpty().contains(it) }
            }
        }
        if (block) blockedCount++
        return block
    }
}
