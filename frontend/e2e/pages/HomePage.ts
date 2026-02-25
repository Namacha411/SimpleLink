import type { Page } from '@playwright/test'

export class HomePage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/')
  }

  get newNoteButton() {
    return this.page.locator('a[href="/notes/new"] button, button:has-text("新規作成")').first()
  }

  get helpButton() {
    return this.page.locator('button[title="ヘルプ"]')
  }

  get searchInput() {
    return this.page.locator('input[type="search"], input[placeholder*="検索"]').first()
  }

  async search(query: string) {
    await this.searchInput.fill(query)
    await this.page.keyboard.press('Enter')
    await this.page.waitForTimeout(1000)
  }
}
