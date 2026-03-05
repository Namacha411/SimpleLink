import type { Page } from '@playwright/test'

export class SearchPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/search')
  }

  get keywordInput() {
    return this.page.locator('input[placeholder*="キーワード"]')
  }

  get dateStartInput() {
    return this.page.locator('#date-start')
  }

  get dateEndInput() {
    return this.page.locator('#date-end')
  }

  get recentTagsLabel() {
    return this.page.locator('text=最近使ったタグ')
  }

  get resultCount() {
    return this.page.locator('text=/\\d+件の結果/')
  }

  get noResultsMessage() {
    return this.page.locator('text=/に一致する結果はありません/')
  }

  get emptyPrompt() {
    return this.page.locator('text=検索キーワードを入力してください')
  }

  async search(query: string) {
    await this.keywordInput.fill(query)
    // Search is debounced at 300 ms; wait for results
    await this.page.waitForTimeout(600)
  }

  async searchByTag(tag: string) {
    await this.search(`#${tag}`)
  }

  async setDateRange(start: string, end: string) {
    await this.dateStartInput.fill(start)
    await this.dateEndInput.fill(end)
    await this.page.waitForTimeout(600)
  }

  /** Returns all visible note-card links in the results area */
  resultNoteLinks() {
    return this.page.locator('a[href^="/notes/"]:not([href="/notes/new"])')
  }
}
