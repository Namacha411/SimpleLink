import type { Page } from '@playwright/test'

export class ActivityPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/activity')
  }

  get heading() {
    return this.page.locator('h1:has-text("アクティビティ")')
  }

  get totalNotesCard() {
    return this.page.locator('text=総ノート数').first()
  }

  get activeDaysCard() {
    return this.page.locator('text=アクティブ日数').first()
  }

  get calendarHeading() {
    return this.page.locator('text=ノート作成履歴')
  }
}
