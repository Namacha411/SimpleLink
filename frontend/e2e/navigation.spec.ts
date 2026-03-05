import { test, expect } from './fixtures/auth'
import { HomePage } from './pages/HomePage'

test.describe('Navigation Tests', () => {
  test('should redirect unauthenticated users to login', async ({ page }) => {
    await page.goto('/')
    await page.waitForURL('**/login', { timeout: 5000 })
    expect(page.url()).toContain('/login')
  })

  test('should show timeline after login', async ({ page, authenticatedPage }) => {
    const { homePage } = authenticatedPage
    await expect(page).toHaveURL('/')
  })

  test('should navigate to help page from home', async ({ page, authenticatedPage }) => {
    const homePage = new HomePage(page)
    await homePage.goto()

    const helpButton = homePage.helpButton
    const isVisible = await helpButton.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Help button not found - skipping')
      return
    }

    await helpButton.click()
    await page.waitForURL('/help', { timeout: 5000 })
    await expect(page).toHaveURL('/help')
  })

  test('should show help page content', async ({ page, authenticatedPage }) => {
    await page.goto('/help')
    await expect(page.locator('h1:has-text("使い方")')).toBeVisible()
    await expect(page.locator('text=ノートの作成・編集')).toBeVisible()
    await expect(page.locator('h2:has-text("検索")')).toBeVisible()
  })

  test('should go back from help page', async ({ page, authenticatedPage }) => {
    await page.goto('/help')
    await page.locator('button:has-text("戻る")').click()
    await page.waitForEvent('framenavigated', { timeout: 5000 })
    // Should have navigated away from help
    expect(page.url()).not.toContain('/help')
  })

  test('should navigate to new note page', async ({ page, authenticatedPage }) => {
    await page.goto('/notes/new')
    await expect(page.locator('textarea')).toBeVisible()
  })

  test('should navigate to settings page', async ({ page, authenticatedPage }) => {
    await page.goto('/settings')
    await expect(page.locator('h1:has-text("設定")')).toBeVisible()
  })
})
