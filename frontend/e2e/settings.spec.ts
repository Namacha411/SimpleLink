import { test, expect } from './fixtures/auth'
import { SettingsPage } from './pages/SettingsPage'

test.describe('Settings', () => {
  test('設定ページにアカウント・エクスポート・インポート・ゴミ箱・APIリンクがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.goto()

    await expect(settingsPage.heading).toBeVisible()
    await expect(settingsPage.accountLink).toBeVisible()
    await expect(settingsPage.exportLink).toBeVisible()
    await expect(settingsPage.importLink).toBeVisible()
    await expect(settingsPage.trashLink).toBeVisible()
    await expect(settingsPage.apiLink).toBeVisible()
  })

  test('アカウント設定にメール変更フォームがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoAccount()

    await expect(page.locator('text=メールアドレスの変更')).toBeVisible()
    await expect(page.locator('input[type="email"]')).toBeVisible()
  })

  test('アカウント設定にパスワード変更フォームがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoAccount()

    await expect(page.locator('text=パスワードの変更')).toBeVisible()
    await expect(page.locator('input[type="password"]').first()).toBeVisible()
  })

  test('アカウント設定にアカウント削除（確認入力付き）ダイアログがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoAccount()

    await expect(page.locator('text=アカウントの削除')).toBeVisible()
    await page.locator('button:has-text("アカウントを削除")').click()

    // Alert dialog appears with email confirmation input
    await expect(page.locator('[role="alertdialog"]')).toBeVisible()
    await expect(page.locator('[role="alertdialog"] input[type="email"]')).toBeVisible()

    // Close the dialog
    await page.locator('[role="alertdialog"] button:has-text("キャンセル")').click()
  })

  test('エクスポートページにノート数とダウンロードボタンがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoExport()

    await expect(page.locator('text=エクスポート対象')).toBeVisible()
    await expect(page.locator('button:has-text("ZIPでダウンロード")')).toBeVisible()
  })

  test('インポートページにファイルアップロードエリアがある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoImport()

    await expect(page.locator('text=ファイルをここにドラッグ&ドロップ')).toBeVisible()
    await expect(page.locator('button:has-text("ファイルを選択")')).toBeVisible()
  })

  test('APIページにアクセストークン取得ボタンが表示される', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoApi()

    await expect(page.locator('text=API ベース URL')).toBeVisible()
    // Either the token value UI or the "トークンを取得" button must be present
    const tokenValueLocator = page.locator('[data-testid="access-token-value"]')
    const getTokenButtonLocator = page.locator('button:has-text("トークンを取得")')
    const hasTokenValue = await tokenValueLocator.isVisible().catch(() => false)
    const hasGetTokenButton = await getTokenButtonLocator.isVisible().catch(() => false)
    expect(hasTokenValue || hasGetTokenButton).toBeTruthy()
  })

  test('APIページにエンドポイントURLコピー機能がある', async ({ page, authenticatedPage }) => {
    const settingsPage = new SettingsPage(page)
    await settingsPage.gotoApi()

    // Copy button next to the base URL
    await expect(page.locator('button:has-text("コピー")')).toBeVisible()
  })
})
