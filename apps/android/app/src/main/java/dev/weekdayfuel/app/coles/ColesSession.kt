package dev.weekdayfuel.app.coles

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import dev.weekdayfuel.app.R
import org.json.JSONObject

/** Owns a coles.com.au WebView, shown only in the Coles screen, that reads Coles prices and sets the Coles trolley. No JavaScript bridge. */
@SuppressLint("SetJavaScriptEnabled")
class ColesSession(private val context: Context) {
    interface Listener {
        /** Phase is [ColesPricesPhase.DONE] or [ColesPricesPhase.ERROR]. */
        fun onColesPrices(state: ColesPricesState)

        fun onColesTrolleyNeedsLogin()

        /** Phase is [ColesTrolleyPhase.DONE] or [ColesTrolleyPhase.ERROR]. */
        fun onColesTrolley(state: ColesTrolleyState)
    }

    var listener: Listener? = null

    private val handler = Handler(Looper.getMainLooper())
    private val script: String by lazy {
        context.assets.open(SCRIPT_ASSET).bufferedReader().use { it.readText() }
    }
    private val trolleyScript: String by lazy {
        context.assets.open(TROLLEY_ASSET).bufferedReader().use { it.readText() }
    }
    private var pending: List<String>? = null
    private var polling = false
    private var pendingSend: List<ColesTrolleyLine>? = null
    private var pendingSendKeep: List<String>? = null
    private var sendPolling = false
    private var loginNotified = false
    private var promptedLogin = false
    private var notReadySince = 0L
    private var clearHistoryOnLoad = false
    private var pageLoading = false
    private var needsFreshPage = false
    private var destroyed = false
    private val poller = Runnable { poll() }
    private val retry = Runnable { if (pending != null && !polling && !pageLoading) start() }
    private val watchdog =
        Runnable {
            // A hung request leaves the script "fetching", which refuses start(); reload the page before the next refresh.
            needsFreshPage = true
            fail(context.getString(R.string.coles_timeout))
        }
    private val sendPoller = Runnable { pollSend() }
    private val sendRetry = Runnable { retrySend() }
    private val sendWatchdog =
        Runnable {
            needsFreshPage = true
            failSend(context.getString(R.string.coles_timeout))
        }

    /** True while the Coles screen is up: the page is then the owner's, so refreshes neither navigate nor unload it. */
    var visible = false
        set(value) {
            field = value
            if (!value) unloadIfIdle()
        }

    val hasPendingSend: Boolean get() = pendingSend != null

    val hasPendingPrices: Boolean get() = pending != null

    fun onLoginPage(): Boolean {
        val uri = webView.url?.let(Uri::parse) ?: return false
        return ColesUrls.isLoginPage(uri.scheme, uri.host, uri.path)
    }

    /** Open the login form only from the shop or a blank page. Leave a login page or an identity provider alone. */
    fun shouldOpenLoginForm(): Boolean {
        val uri = webView.url?.let(Uri::parse) ?: return true
        if (uri.scheme != "https") return true
        if (ColesUrls.isLoginPage(uri.scheme, uri.host, uri.path)) return false
        return ColesUrls.isColesPage(uri.scheme, uri.host)
    }

    val webView: WebView =
        WebView(context).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)
            webViewClient = SessionClient()
        }

    private fun onColesPage(): Boolean =
        webView.url?.let(Uri::parse)?.let { ColesUrls.isColesPage(it.scheme, it.host) } == true

    /** Loads a page for the owner; Back from it closes the screen instead of returning to background loads. */
    fun load(url: String) {
        if (destroyed) return
        clearHistoryOnLoad = true
        webView.loadUrl(url)
    }

    fun send(lines: List<ColesTrolleyLine>, keep: List<String>? = null) {
        if (destroyed) return
        pendingSend = lines
        pendingSendKeep = keep
        sendPolling = false
        loginNotified = false
        promptedLogin = false
        notReadySince = 0L
        handler.removeCallbacks(sendPoller)
        handler.removeCallbacks(sendRetry)
        armSendWatchdog()
        when {
            needsFreshPage || !onColesPage() -> webView.loadUrl(ColesUrls.HOME_URL)
            !pageLoading -> startSend()
        }
    }

    fun cancelSend() {
        clearSend()
        unloadIfIdle()
    }

    fun refreshPrices(ids: List<String>) {
        if (destroyed) return
        pending = ids
        polling = false
        promptedLogin = false
        notReadySince = 0L
        handler.removeCallbacks(poller)
        handler.removeCallbacks(retry)
        handler.removeCallbacks(watchdog)
        handler.postDelayed(watchdog, TIMEOUT_MS)
        when {
            !visible && pendingSend == null && (needsFreshPage || !onColesPage()) -> webView.loadUrl(ColesUrls.HOME_URL)
            !pageLoading -> start()
        }
    }

    fun cancel() {
        pending = null
        polling = false
        handler.removeCallbacks(poller)
        handler.removeCallbacks(retry)
        handler.removeCallbacks(watchdog)
    }

    fun destroy() {
        cancel()
        clearSend()
        destroyed = true
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.destroy()
    }

    private fun start() {
        val ids = pending ?: return
        if (pageLoading || !onColesPage() || onLoginPage()) return
        handler.removeCallbacks(poller)
        handler.removeCallbacks(retry)
        handler.removeCallbacks(watchdog)
        handler.postDelayed(watchdog, TIMEOUT_MS)
        polling = true
        webView.evaluateJavascript("$script\nwindow.__weekdayFuelColesPrices.start(${ColesPricesJson.idsToJson(ids)});", null)
        handler.postDelayed(poller, POLL_MS)
    }

    private fun poll() {
        if (!polling) return
        webView.evaluateJavascript(STATE_EXPRESSION) { result ->
            if (!polling) return@evaluateJavascript
            val state = runCatching { ColesPricesJson.parseScriptState(result) }.getOrNull()
            when (state?.phase) {
                null -> {
                    // A new document dropped the script; onPageFinished or this restarts it.
                    polling = false
                    if (!pageLoading) start()
                }
                ColesPricesPhase.NOT_READY -> {
                    // No key or store yet. A real shop page gets them quickly; staying without them means log in.
                    polling = false
                    if (promptIfNotLoggedIn()) return@evaluateJavascript
                    handler.postDelayed(retry, RETRY_MS)
                }
                ColesPricesPhase.IDLE, ColesPricesPhase.FETCHING -> handler.postDelayed(poller, POLL_MS)
                ColesPricesPhase.DONE, ColesPricesPhase.ERROR -> finish(state)
            }
        }
    }

    private fun fail(message: String) {
        if (pending == null) return
        finish(ColesPricesState(ColesPricesPhase.ERROR, null, null, JSONObject(), message))
    }

    /** Unloads the page between uses (refreshes are hours apart) so Coles' scripts don't run in the background. */
    private fun unloadIfIdle() {
        if (!destroyed && !visible && pending == null && pendingSend == null) webView.loadUrl(BLANK_URL)
    }

    private fun clearSend() {
        pendingSend = null
        pendingSendKeep = null
        sendPolling = false
        loginNotified = false
        handler.removeCallbacks(sendPoller)
        handler.removeCallbacks(sendRetry)
        handler.removeCallbacks(sendWatchdog)
    }

    private fun armSendWatchdog() {
        handler.removeCallbacks(sendWatchdog)
        handler.postDelayed(sendWatchdog, SEND_TIMEOUT_MS)
    }

    private fun startSend() {
        val lines = pendingSend ?: return
        // The script's relative /api/bff requests only exist on www.coles.com.au, not on the login pages.
        if (pageLoading || !onColesPage() || onLoginPage()) return
        handler.removeCallbacks(sendRetry)
        handler.removeCallbacks(sendPoller)
        sendPolling = true
        val keep = pendingSendKeep
        val keepArg = if (keep != null) ",${ColesTrolleyJson.keepToJson(keep)}" else ""
        webView.evaluateJavascript("$trolleyScript\nwindow.__weekdayFuelColesTrolley.start(${ColesTrolleyJson.linesToJson(lines)}$keepArg);", null)
        handler.postDelayed(sendPoller, POLL_MS)
    }

    private fun retrySend() {
        // Off the shop site (e.g. on the login pages), the next Coles page load restarts the send.
        if (pendingSend == null || pageLoading || !onColesPage() || onLoginPage()) return
        if (loginNotified) armSendWatchdog()
        startSend()
    }

    /** The owner says they've logged in: re-check now, from the shop site if they're elsewhere. */
    fun retryNow() {
        if (destroyed || pendingSend == null || sendPolling) return
        promptedLogin = false
        notReadySince = 0L
        if (pageLoading || !onColesPage() || onLoginPage()) webView.loadUrl(ColesUrls.HOME_URL) else retrySend()
    }

    /** The owner says they've logged in, and only prices were waiting. */
    fun retryPrices() {
        if (destroyed || pending == null || polling) return
        promptedLogin = false
        notReadySince = 0L
        handler.removeCallbacks(watchdog)
        if (pageLoading || !onColesPage() || onLoginPage()) webView.loadUrl(ColesUrls.HOME_URL) else start()
    }

    fun failPricesForDismiss() {
        fail(context.getString(R.string.coles_login_cancelled))
    }

    private fun pollSend() {
        if (!sendPolling) return
        webView.evaluateJavascript(TROLLEY_STATE_EXPRESSION) { result ->
            if (!sendPolling) return@evaluateJavascript
            val state = runCatching { ColesTrolleyJson.parseScriptState(result) }.getOrNull()
            when (state?.phase) {
                null -> {
                    // A new document dropped the script; onPageFinished or this restarts it.
                    sendPolling = false
                    if (!pageLoading) startSend()
                }
                ColesTrolleyPhase.IDLE, ColesTrolleyPhase.FETCHING -> handler.postDelayed(sendPoller, POLL_MS)
                ColesTrolleyPhase.NOT_READY -> {
                    sendPolling = false
                    if (promptIfNotLoggedIn()) return@evaluateJavascript
                    handler.postDelayed(sendRetry, RETRY_MS)
                }
                ColesTrolleyPhase.NEEDS_LOGIN -> {
                    sendPolling = false
                    promptLogin()
                }
                ColesTrolleyPhase.DONE -> {
                    clearSend()
                    listener?.onColesTrolley(state)
                    unloadIfIdle()
                }
                ColesTrolleyPhase.ERROR -> {
                    clearSend()
                    listener?.onColesTrolley(
                        ColesTrolleyState(ColesTrolleyPhase.ERROR, emptyList(), context.getString(R.string.coles_trolley_failed)),
                    )
                    unloadIfIdle()
                }
            }
        }
    }

    /** Logged out, or the shop page never got a store. Show Coles and wait; don't burn the timeout. */
    private fun promptIfNotLoggedIn(): Boolean {
        val now = SystemClock.elapsedRealtime()
        if (notReadySince == 0L) notReadySince = now
        if (!ColesUrls.promptForLogin(onLoginPage(), now - notReadySince)) return false
        promptLogin()
        return true
    }

    private fun promptLogin() {
        if (destroyed) return
        if (pending == null && pendingSend == null) return
        val first = !promptedLogin
        promptedLogin = true
        polling = false
        sendPolling = false
        handler.removeCallbacks(watchdog)
        handler.removeCallbacks(sendWatchdog)
        handler.removeCallbacks(poller)
        handler.removeCallbacks(sendPoller)
        handler.removeCallbacks(retry)
        handler.removeCallbacks(sendRetry)
        loginNotified = true
        if (first) listener?.onColesTrolleyNeedsLogin()
    }

    private fun failSend(message: String) {
        if (pendingSend == null) return
        clearSend()
        needsFreshPage = true
        listener?.onColesTrolley(ColesTrolleyState(ColesTrolleyPhase.ERROR, emptyList(), message))
        unloadIfIdle()
    }

    /** Finishes a price refresh; unloads the page only when idle so Coles' scripts are not left running in the background. */
    private fun finish(state: ColesPricesState) {
        cancel()
        unloadIfIdle()
        listener?.onColesPrices(state)
    }

    private inner class SessionClient : WebViewClient() {
        // Only http(s) loads are allowed; app links, store links and intents are dropped.
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val scheme = request.url.scheme
            return scheme != "http" && scheme != "https"
        }

        override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
            pageLoading = true
            needsFreshPage = false
            notReadySince = 0L
        }

        override fun onPageFinished(view: WebView, url: String?) {
            pageLoading = false
            if (clearHistoryOnLoad) {
                clearHistoryOnLoad = false
                view.clearHistory()
            }
            val uri = url?.let(Uri::parse)
            val coles = uri?.let { ColesUrls.isColesPage(it.scheme, it.host) } == true
            val login = uri?.let { ColesUrls.isLoginPage(it.scheme, it.host, it.path) } == true
            if ((pending != null || pendingSend != null) && (login || (uri?.scheme == "https" && !coles))) {
                promptLogin()
                return
            }
            if (pending != null && !polling && coles) start()
            if (pendingSend != null && !sendPolling && coles) {
                if (loginNotified) armSendWatchdog()
                startSend()
            }
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) {
                needsFreshPage = true
                fail(context.getString(R.string.coles_offline))
                failSend(context.getString(R.string.coles_offline))
            }
        }
    }

    private companion object {
        const val SCRIPT_ASSET = "coles/prices.js"
        const val TROLLEY_ASSET = "coles/trolley.js"
        const val BLANK_URL = "about:blank"
        const val STATE_EXPRESSION = "window.__weekdayFuelColesPrices ? window.__weekdayFuelColesPrices.state() : null"
        const val TROLLEY_STATE_EXPRESSION = "window.__weekdayFuelColesTrolley ? window.__weekdayFuelColesTrolley.state() : null"
        const val POLL_MS = 300L
        const val RETRY_MS = 1_000L
        const val TIMEOUT_MS = 30_000L
        const val SEND_TIMEOUT_MS = 60_000L
    }
}
