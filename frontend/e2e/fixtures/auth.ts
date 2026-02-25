import { test as base } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { HomePage } from '../pages/HomePage'

type AuthFixtures = {
  authenticatedPage: { loginPage: LoginPage; homePage: HomePage }
}

export const test = base.extend<AuthFixtures>({
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page)
    const homePage = new HomePage(page)
    await loginPage.login()
    await use({ loginPage, homePage })
  },
})

export { expect } from '@playwright/test'
