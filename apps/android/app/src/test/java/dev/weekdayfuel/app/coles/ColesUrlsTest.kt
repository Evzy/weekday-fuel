package dev.weekdayfuel.app.coles

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ColesUrlsTest {
    @Test
    fun checkoutIsOnTheColesSite() {
        assertTrue(ColesUrls.CHECKOUT_URL.startsWith(ColesUrls.HOME_URL))
    }

    @Test
    fun loginPagesAreTheAccountAndAuthLoginRoutes() {
        assertTrue(ColesUrls.isLoginPage("https", "www.coles.com.au", "/account/login"))
        assertTrue(ColesUrls.isLoginPage("https", "www.coles.com.au", "/auth/login"))
        assertFalse(ColesUrls.isLoginPage("https", "www.coles.com.au", "/"))
        assertFalse(ColesUrls.isLoginPage("https", "www.coles.com.au", "/checkout"))
        assertFalse(ColesUrls.isLoginPage("https", "secure.coles.com.au", "/login"))
        assertFalse(ColesUrls.isLoginPage("http", "www.coles.com.au", "/account/login"))
    }

    @Test
    fun aShopPageWithNoStorePromptsForLoginAfterTheWait() {
        assertFalse(ColesUrls.promptForLogin(false, ColesUrls.NOT_READY_LOGIN_MS - 1))
        assertTrue(ColesUrls.promptForLogin(false, ColesUrls.NOT_READY_LOGIN_MS))
        assertTrue(ColesUrls.promptForLogin(true, 0))
    }

    @Test
    fun onlyHttpsColesShopHostIsAColesPage() {
        assertTrue(ColesUrls.isColesPage("https", "www.coles.com.au"))
        assertFalse(ColesUrls.isColesPage("http", "www.coles.com.au"))
        assertFalse(ColesUrls.isColesPage("https", "coles.com.au"))
        assertFalse(ColesUrls.isColesPage("https", "www.coles.com.au.evil.example"))
        assertFalse(ColesUrls.isColesPage("https", null))
    }
}
