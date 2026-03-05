import { test, expect } from '@playwright/test'
import { TEST_CONFIG } from './config'
import { LoginPage } from './pages/LoginPage'

test.describe('Auth', () => {
  test('ログインフォームにメール・パスワード入力欄とボタンがある', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()

    await expect(loginPage.emailInput).toBeVisible()
    await expect(loginPage.passwordInput).toBeVisible()
    await expect(loginPage.submitButton).toBeVisible()
  })

  test('正しい認証情報でログイン → / にリダイレクト', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()

    await loginPage.emailInput.fill(TEST_CONFIG.email)
    await loginPage.passwordInput.fill(TEST_CONFIG.password)
    await loginPage.submitButton.click()

    await expect(page).toHaveURL('/', { timeout: 10000 })
  })

  test('誤ったパスワードでログイン → エラーメッセージが表示される', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()

    await loginPage.emailInput.fill(TEST_CONFIG.email)
    await loginPage.passwordInput.fill('wrongpassword_invalid')
    await loginPage.submitButton.click()

    // Error container appears
    await expect(page.locator('[class*="destructive"]').first()).toBeVisible({ timeout: 10000 })
  })

  test('ログアウトボタンを押す → /login にリダイレクト', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.login()

    // Header logout button
    await page.locator('button[title="ログアウト"]').click()
    await expect(page).toHaveURL(/\/login/, { timeout: 10000 })
  })

  test('未認証で / にアクセス → /login にリダイレクト', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 })
  })

  test('未認証で /notes/new にアクセス → /login にリダイレクト', async ({ page }) => {
    await page.goto('/notes/new')
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 })
  })

  test('未認証で /settings にアクセス → /login にリダイレクト', async ({ page }) => {
    await page.goto('/settings')
    await expect(page).toHaveURL(/\/login/, { timeout: 5000 })
  })

  test('サインアップページにメール・パスワード入力欄がある', async ({ page }) => {
    await page.goto('/signup')
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })
})
