import type { Page } from '@playwright/test'

export class NoteDetailPage {
  constructor(private page: Page) {}

  async goto(noteId: string) {
    await this.page.goto(`/notes/${noteId}`)
  }

  get editButton() {
    return this.page.locator('button:has-text("編集")')
  }

  get closeButton() {
    return this.page.locator('button[aria-label="閉じる"]')
  }

  get replyButton() {
    return this.page.locator('button:has-text("返信")')
  }

  get quoteButton() {
    return this.page.locator('button:has-text("引用")')
  }

  get downloadButton() {
    return this.page.locator('button:has-text("ダウンロード")')
  }

  get referencingNotesList() {
    return this.page.locator('text=このノートへの返信, text=このノートを引用しているノート').first()
  }
}
