import type { Page } from '@playwright/test'
import { TEST_CONFIG } from '../config'

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/login')
  }

  async login(email = TEST_CONFIG.email, password = TEST_CONFIG.password) {
    await this.goto()
    await this.page.fill('input[type="email"]', email)
    await this.page.fill('input[type="password"]', password)
    await this.page.click('button[type="submit"]')
    await this.page.waitForURL('/', { timeout: 10000 })
  }

  get emailInput() {
    return this.page.locator('input[type="email"]')
  }

  get passwordInput() {
    return this.page.locator('input[type="password"]')
  }

  get submitButton() {
    return this.page.locator('button[type="submit"]')
  }
}
