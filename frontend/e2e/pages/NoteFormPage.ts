import type { Page } from '@playwright/test'

export class NoteFormPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/notes/new')
  }

  async gotoReply(noteId: string) {
    await this.page.goto(`/notes/new?replyTo=${noteId}`)
  }

  async gotoQuote(noteId: string) {
    await this.page.goto(`/notes/new?quote=${noteId}`)
  }

  get textarea() {
    return this.page.locator('textarea')
  }

  get saveButton() {
    return this.page.locator('button:has-text("保存")')
  }

  get closeButton() {
    return this.page.locator('button[aria-label="閉じる"]')
  }

  get attachButton() {
    return this.page.locator('button:has-text("添付"), button:has(svg.lucide-paperclip)')
  }

  get fileInput() {
    return this.page.locator('input[type="file"]')
  }

  async fillContent(content: string) {
    await this.textarea.fill(content)
  }

  async save() {
    await this.saveButton.click()
  }
}
