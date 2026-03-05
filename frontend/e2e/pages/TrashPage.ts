import type { Page } from '@playwright/test'

export class TrashPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/settings/trash')
  }

  get emptyMessage() {
    return this.page.locator('text=ゴミ箱は空です')
  }

  get deleteAllButton() {
    return this.page.locator('button:has-text("すべて完全に削除")')
  }

  /** All note cards currently shown in the trash */
  get noteCards() {
    return this.page.locator('[class*="bg-card"]').filter({ has: this.page.locator('button:has-text("復元")') })
  }

  async restore(index = 0) {
    await this.page.locator('button:has-text("復元")').nth(index).click()
    await this.page.waitForTimeout(500)
  }

  async permanentDelete(index = 0) {
    await this.page.locator('button:has-text("完全に削除")').nth(index).click()
    // Confirm in the dialog
    await this.page.locator('[role="alertdialog"] button:has-text("削除")').click()
    await this.page.waitForTimeout(500)
  }

  async emptyAll() {
    await this.deleteAllButton.click()
    // Confirm in the dialog
    await this.page.locator('[role="alertdialog"] button:has-text("すべて削除")').click()
    await this.page.waitForTimeout(500)
  }
}
