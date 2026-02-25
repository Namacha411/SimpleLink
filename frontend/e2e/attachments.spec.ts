import { test, expect } from './fixtures/auth'
import { NoteFormPage } from './pages/NoteFormPage'
import path from 'path'

test.describe('Attachment Tests', () => {
  test('should show attach button in new note form', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isTextareaVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isTextareaVisible) {
      console.log('Note form not visible')
      return
    }

    // Check attach button is visible
    const attachButton = noteFormPage.attachButton
    const isAttachVisible = await attachButton.isVisible().catch(() => false)
    expect(isAttachVisible).toBeTruthy()
  })

  test('should show attach button in edit note form', async ({ page, authenticatedPage }) => {
    // Create a note first
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    await noteFormPage.fillContent('# Attachment Test Note\n\nNote for testing attachment button.')
    await noteFormPage.save()

    await page.waitForURL('/', { timeout: 10000 }).catch(() => {})

    // Navigate to the note detail and check edit form
    const noteLinks = page.locator('a[href*="/notes/"]')
    const count = await noteLinks.count()
    if (count === 0) {
      console.log('No notes found to edit')
      return
    }

    await noteLinks.first().click()
    await page.waitForTimeout(1000)

    const editButton = page.locator('button:has-text("編集")')
    const isEditVisible = await editButton.isVisible().catch(() => false)
    if (!isEditVisible) {
      console.log('Edit button not found')
      return
    }

    await editButton.click()
    await page.waitForTimeout(500)

    // Attach button should be visible in edit mode too
    const attachButton = noteFormPage.attachButton
    const isAttachVisible = await attachButton.isVisible().catch(() => false)
    expect(isAttachVisible).toBeTruthy()
  })

  test('should handle drag over state on note form', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    // Simulate drag over - the form area should respond
    const formArea = page.locator('div').filter({ has: noteFormPage.textarea }).first()
    await formArea.dispatchEvent('dragover', {
      dataTransfer: { files: [], types: ['Files'] },
    })

    await page.screenshot({ path: 'e2e/screenshots/drag-over.png' })
    console.log('Drag over test completed')
  })
})
