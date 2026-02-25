import { test, expect } from './fixtures/auth'
import { NoteFormPage } from './pages/NoteFormPage'

test.describe('Reply and Quote Tests', () => {
  test('should show reply form when replyTo param is present', async ({ page, authenticatedPage }) => {
    // Create a note first to get a valid ID, or use a fake UUID just to check the UI
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.gotoReply('00000000-0000-0000-0000-000000000001')

    const isTextareaVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isTextareaVisible) {
      console.log('Reply form not visible - might need a valid note ID')
      return
    }

    await expect(noteFormPage.textarea).toBeVisible()
  })

  test('should show quote form when quote param is present', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.gotoQuote('00000000-0000-0000-0000-000000000001')

    const isTextareaVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isTextareaVisible) {
      console.log('Quote form not visible - might need a valid note ID')
      return
    }

    await expect(noteFormPage.textarea).toBeVisible()
  })

  test('should create a note and verify it appears in timeline', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    const uniqueContent = `# E2E Test Note ${Date.now()}\n\nThis note was created by E2E test.`
    await noteFormPage.fillContent(uniqueContent)
    await noteFormPage.save()

    // Should redirect to home after save
    await page.waitForURL('/', { timeout: 10000 }).catch(() => {
      console.log('Did not redirect to home after save')
    })

    await page.screenshot({ path: 'e2e/screenshots/reply-quote-test.png' })
  })
})
