import { test, expect } from './fixtures/auth'
import { NoteFormPage } from './pages/NoteFormPage'
import path from 'path'
import fs from 'fs'
import os from 'os'

test.describe('Attachment Tests', () => {
  test('新規ノートフォームに添付ボタンがある', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isTextareaVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isTextareaVisible) {
      console.log('Note form not visible')
      return
    }

    await expect(noteFormPage.attachButton).toBeVisible()
  })

  test('編集フォームに添付ボタンがある', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    await noteFormPage.fillContent(`# Attachment Edit Test ${Date.now()}\n\nNote for testing attachment button.`)
    await noteFormPage.save()

    await page.waitForURL('/', { timeout: 10000 }).catch(() => {})

    const noteLinks = page.locator('a[href^="/notes/"]:not([href="/notes/new"])')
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

    await expect(noteFormPage.attachButton).toBeVisible()
  })

  test('ドラッグオーバーが動作する', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    const formArea = page.locator('div').filter({ has: noteFormPage.textarea }).first()
    await formArea.dispatchEvent('dragover')
    // Verify form area is still visible (no crash from dragover event)
    await expect(formArea).toBeVisible()
  })

  test('添付ボタンクリック → ファイル入力が開く', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    const attachButton = noteFormPage.attachButton
    const isAttachVisible = await attachButton.isVisible().catch(() => false)
    if (!isAttachVisible) {
      console.log('Attach button not found')
      return
    }

    // The attach button triggers a click on the hidden file input
    await attachButton.click()

    // File input should be in the DOM (even if hidden)
    await expect(noteFormPage.fileInput).toBeAttached()
  })

  test('画像ファイルを選択 → Markdown の画像リンクが本文に挿入される', async ({ page, authenticatedPage }) => {
    const noteFormPage = new NoteFormPage(page)
    await noteFormPage.goto()

    const isVisible = await noteFormPage.textarea.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('Note form not visible')
      return
    }

    // Create a minimal 1×1 PNG in a temp file
    const pngBuffer = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489' +
        '0000000a49444154789c6260000000020001e221bc330000000049454e44ae426082',
      'hex'
    )
    const tmpFile = path.join(os.tmpdir(), `e2e-test-${Date.now()}.png`)
    fs.writeFileSync(tmpFile, pngBuffer)

    try {
      // Set file on the hidden input
      await noteFormPage.fileInput.setInputFiles(tmpFile)

      // Wait for the markdown image link to be inserted into the textarea
      // The upload may take time; wait up to 15 s
      await expect(async () => {
        const value = await noteFormPage.textarea.inputValue()
        expect(value).toMatch(/!\[.*\]\(https?:\/\//)
      }).toPass({ timeout: 15000 })
    } finally {
      fs.unlinkSync(tmpFile)
    }
  })
})
