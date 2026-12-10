package com.mibrowser

import android.annotation.SuppressLint
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Bitmap
import android.os.Bundle
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.inputmethod.EditorInfo
import android.webkit.*
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayInputStream

class MainActivity : AppCompatActivity() {
    private lateinit var blocker: AdBlocker
    private lateinit var store: ProfileStore
    private lateinit var cosmeticCss: String
    private lateinit var autofillJs: String
    private lateinit var urlBar: EditText
    private lateinit var holder: FrameLayout
    private lateinit var shield: TextView
    private val tabs = mutableListOf<WebView>()
    private var current = -1
    private val webView get() = tabs[current]

    private fun asset(n: String) = assets.open(n).bufferedReader().readText()

    override fun onCreate(s: Bundle?) {
        super.onCreate(s)
        blocker = AdBlocker(this); store = ProfileStore(this)
        cosmeticCss = asset("cosmetic.css").replace("\n", " ").replace("'", "\\'")
        autofillJs = asset("autofill.js")
        setContentView(buildUi())
        newTab(intent?.dataString ?: "https://duckduckgo.com")
    }

    private fun buildUi(): View {
        fun btn(t: String, a: () -> Unit) = Button(this).apply { text = t; minWidth = 0; minimumWidth = 0; setOnClickListener { a() } }
        urlBar = EditText(this).apply {
            hint = "Busca o escribe una dirección"; setSingleLine(); imeOptions = EditorInfo.IME_ACTION_GO
            inputType = InputType.TYPE_TEXT_VARIATION_URI
            setOnEditorActionListener { _, _, e -> if (e == EditorInfo.IME_ACTION_GO || e?.keyCode == KeyEvent.KEYCODE_ENTER) { webView.loadUrl(toUrl(text.toString())); true } else false }
        }
        shield = TextView(this).apply { text = "🛡 0"; setPadding(12, 0, 12, 0) }
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; setPadding(8, 8, 8, 8)
            addView(urlBar, LinearLayout.LayoutParams(0, -2, 1f)); addView(shield)
            addView(btn("✎") { autofill() }); addView(btn("＋") { newTab("https://duckduckgo.com") })
            addView(btn("👤") { editProfile() }); addView(btn("⋮") { tabMenu() })
        }
        holder = FrameLayout(this)
        return LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; addView(bar); addView(holder, LinearLayout.LayoutParams(-1, 0, 1f)) }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun newTab(url: String) {
        val wv = WebView(this)
        wv.settings.apply {
            javaScriptEnabled = true; domStorageEnabled = true
            setSupportMultipleWindows(true); javaScriptCanOpenWindowsAutomatically = false // sin pop-ups
            allowFileAccess = false; allowContentAccess = false
            mediaPlaybackRequiresUserGesture = true
        }
        CookieManager.getInstance().setAcceptThirdPartyCookies(wv, false) // sin cookies de rastreo
        wv.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? =
                if (!r.isForMainFrame && blocker.shouldBlock(r.url, v.url)) {
                    runOnUiThread { shield.text = "🛡 ${blocker.blockedCount}" }
                    WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0)))
                } else null
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                if (r.url.scheme !in listOf("http", "https")) { // bloquea esquemas raros (intent://, market://...)
                    return true
                }
                return false
            }
            override fun onPageStarted(v: WebView, url: String, f: Bitmap?) { if (v === webView) urlBar.setText(url) }
            override fun onPageFinished(v: WebView, url: String) {
                v.evaluateJavascript("(function(){var s=document.createElement('style');s.textContent='$cosmeticCss';document.documentElement.appendChild(s)})()", null)
                v.evaluateJavascript(autofillJs, null)
            }
        }
        wv.webChromeClient = object : WebChromeClient() {
            // pop-ups solo abren pestana si hubo gesto del usuario
            override fun onCreateWindow(v: WebView, dialog: Boolean, userGesture: Boolean, msg: android.os.Message): Boolean {
                if (!userGesture) return false
                val t = WebView(this@MainActivity); (msg.obj as WebView.WebViewTransport).webView = t; msg.sendToTarget()
                t.webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(x: WebView, r: WebResourceRequest): Boolean { newTab(r.url.toString()); x.destroy(); return true }
                }; return true
            }
            override fun onPermissionRequest(r: PermissionRequest) = r.deny()
            override fun onGeolocationPermissionsShowPrompt(o: String, cb: GeolocationPermissions.Callback) = cb.invoke(o, false, false)
        }
        tabs.add(wv); show(tabs.size - 1); wv.loadUrl(toUrl(url))
    }

    private fun show(i: Int) {
        current = i; holder.removeAllViews(); holder.addView(webView, FrameLayout.LayoutParams(-1, -1)); urlBar.setText(webView.url ?: "")
    }
    private fun tabMenu() {
        val names = tabs.mapIndexed { i, t -> "${i + 1}. ${t.title ?: t.url ?: "Nueva pestaña"}" }.toTypedArray()
        AlertDialog.Builder(this).setTitle("Pestañas").setItems(names) { _, i -> show(i) }
            .setNeutralButton("Cerrar actual") { _, _ ->
                tabs.removeAt(current).destroy(); if (tabs.isEmpty()) newTab("https://duckduckgo.com") else show(minOf(current, tabs.size - 1))
            }.show()
    }
    private fun autofill() = webView.evaluateJavascript("$autofillJs;window.__autofill(${store.toJson()})") {
        Toast.makeText(this, "Campos rellenados: $it", Toast.LENGTH_SHORT).show()
    }
    private fun editProfile() {
        val form = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(40, 20, 40, 0) }
        val inputs = ProfileStore.FIELDS.map { (k, label) -> k to EditText(this).apply { hint = label; setText(store.get(k)); setSingleLine() }.also(form::addView) }
        AlertDialog.Builder(this).setTitle("Mis datos (cifrados)").setView(ScrollView(this).apply { addView(form) })
            .setPositiveButton("Guardar") { _, _ -> inputs.forEach { (k, e) -> store.set(k, e.text.toString().trim()) } }
            .setNegativeButton("Cancelar", null).show()
    }
    private fun toUrl(s: String): String {
        val t = s.trim()
        return when {
            Regex("^https?://", RegexOption.IGNORE_CASE).containsMatchIn(t) -> t
            Regex("^[\\w-]+(\\.[\\w-]+)+(:\\d+)?(/.*)?$").matches(t) -> "https://$t"
            else -> "https://duckduckgo.com/?q=" + java.net.URLEncoder.encode(t, "UTF-8")
        }
    }
    @Deprecated("Deprecated in Java")
    override fun onBackPressed() { if (webView.canGoBack()) webView.goBack() else super.onBackPressed() }
    override fun onNewIntent(i: Intent) { super.onNewIntent(i); i.dataString?.let { newTab(it) } }
}
