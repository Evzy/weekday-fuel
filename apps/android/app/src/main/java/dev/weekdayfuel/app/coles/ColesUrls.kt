package dev.weekdayfuel.app.coles

object ColesUrls {
    const val HOME_URL = "https://www.coles.com.au/"
    const val LOGIN_URL = "https://www.coles.com.au/account/login"
    const val CHECKOUT_URL = "https://www.coles.com.au/checkout"
    const val SHOP_HOST = "www.coles.com.au"

    /** How long a loaded shop page may sit without a store before we ask the owner to log in. */
    const val NOT_READY_LOGIN_MS = 8_000L

    fun isColesPage(scheme: String?, host: String?): Boolean = scheme == "https" && host == SHOP_HOST

    fun isLoginPage(scheme: String?, host: String?, path: String?): Boolean {
        if (!isColesPage(scheme, host) || path == null) return false
        return path == "/account/login" || path.startsWith("/account/login/") ||
            path == "/auth/login" || path.startsWith("/auth/login/")
    }

    /** A login page, or a shop page that still has no store after [NOT_READY_LOGIN_MS]. */
    fun promptForLogin(loginPage: Boolean, notReadyMs: Long): Boolean =
        loginPage || notReadyMs >= NOT_READY_LOGIN_MS
}
