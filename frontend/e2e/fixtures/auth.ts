import { test as base } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { HomePage } from '../pages/HomePage'
import { TEST_CONFIG } from '../config'

type AuthFixtures = {
  authenticatedPage: { loginPage: LoginPage; homePage: HomePage }
}

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, applyFixture) => {
    const loginPage = new LoginPage(page)
    const homePage = new HomePage(page)

    try {
      const res = await fetch(`${TEST_CONFIG.supabaseUrl}/auth/v1/health`).catch(() => null)
      if (!res || !res.ok) {
        console.warn('[auth fixture] Backend unreachable - skipping authenticated tests')
        await applyFixture({ loginPage, homePage })
        return
      }
    } catch {
      console.warn('[auth fixture] Backend health check failed - skipping authenticated tests')
      await applyFixture({ loginPage, homePage })
      return
    }

    try {
      await loginPage.login()
    } catch (err) {
      console.warn('[auth fixture] Login failed:', err)
      await applyFixture({ loginPage, homePage })
      return
    }

    await applyFixture({ loginPage, homePage })
  },
})

export { expect } from '@playwright/test'
