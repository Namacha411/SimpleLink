import type { Page } from '@playwright/test'

export class SettingsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/settings')
  }

  async gotoAccount() {
    await this.page.goto('/settings/account')
  }

  async gotoExport() {
    await this.page.goto('/settings/export')
  }

  async gotoImport() {
    await this.page.goto('/settings/import')
  }

  async gotoTrash() {
    await this.page.goto('/settings/trash')
  }

  async gotoApi() {
    await this.page.goto('/settings/api')
  }

  get heading() {
    return this.page.locator('h1:has-text("設定")')
  }

  get accountLink() {
    return this.page.locator('a[href="/settings/account"]')
  }

  get exportLink() {
    return this.page.locator('a[href="/settings/export"]')
  }

  get importLink() {
    return this.page.locator('a[href="/settings/import"]')
  }

  get trashLink() {
    return this.page.locator('a[href="/settings/trash"]')
  }

  get apiLink() {
    return this.page.locator('a[href="/settings/api"]')
  }
}
