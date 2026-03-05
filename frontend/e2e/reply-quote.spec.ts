import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { TEST_CONFIG } from './config'
import { waitForNoteCard, getNoteId } from './helpers/notes'

let sharedPage: Page
let ts: number
let parentNoteText: string
let parentNoteId: string

test.describe.serial('Reply and Quote', () => {
  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext()
    sharedPage = await context.newPage()

    await sharedPage.goto('/login')
    await sharedPage.fill('input[type="email"]', TEST_CONFIG.email)
    await sharedPage.fill('input[type="password"]', TEST_CONFIG.password)
    await sharedPage.click('button[type="submit"]')
    await sharedPage.waitForURL('/', { timeout: 10000 })

    ts = Date.now()
    parentNoteText = `Parent note for reply-quote test ${ts}`

    // Create the parent note
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(parentNoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    const card = await waitForNoteCard(sharedPage, parentNoteText)
    parentNoteId = await getNoteId(card)
  })

  test.afterAll(async () => {
    await sharedPage.context().close()
  })

  test('ノート詳細に「返信」ボタンがある', async () => {
    await sharedPage.goto(`/notes/${parentNoteId}`)
    await expect(sharedPage.locator('button:has-text("返信")')).toBeVisible()
  })

  test('返信ボタンを押す → 返信フォームに返信元プレビューが表示される', async () => {
    await sharedPage.goto(`/notes/${parentNoteId}`)
    await sharedPage.locator('button:has-text("返信")').click()
    await sharedPage.waitForURL(`/notes/new?replyTo=${parentNoteId}`, { timeout: 10000 })

    // Reply context shows "返信先:" heading and parent note content
    await expect(sharedPage.locator('text=返信先')).toBeVisible()
    await expect(sharedPage.locator('textarea')).toBeVisible()
  })

  test('返信を作成 → 返信元ノートの詳細に返信が一覧表示される', async () => {
    const replyText = `Reply content ${ts}`

    await sharedPage.goto(`/notes/new?replyTo=${parentNoteId}`)
    await sharedPage.locator('textarea').fill(replyText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    // Navigate to parent note detail
    await sharedPage.goto(`/notes/${parentNoteId}`)

    // ReferencingNotesList shows "返信 (N)"
    await expect(sharedPage.locator('text=/返信 \\(\\d+\\)/')).toBeVisible({ timeout: 10000 })
    await expect(sharedPage.locator(`text=${replyText}`)).toBeVisible()
  })

  test('返信ノートに「返信元」インジケータが表示される', async () => {
    // Go to timeline and find the reply note; it should have a reply indicator
    await sharedPage.goto('/')
    const replyText = `Reply content ${ts}`
    const replyCard = sharedPage.locator('.bg-card').filter({ hasText: replyText })
    // Reply indicator text ends with "への返信"
    await expect(replyCard.locator('text=/への返信/')).toBeVisible({ timeout: 10000 })
  })

  test('ノート詳細に「引用」ボタンがある', async () => {
    await sharedPage.goto(`/notes/${parentNoteId}`)
    await expect(sharedPage.locator('button:has-text("引用")')).toBeVisible()
  })

  test('引用ボタンを押す → 引用フォームに引用元プレビューが表示される', async () => {
    await sharedPage.goto(`/notes/${parentNoteId}`)
    await sharedPage.locator('button:has-text("引用")').click()
    await sharedPage.waitForURL(`/notes/new?quote=${parentNoteId}`, { timeout: 10000 })

    // Quote context shows "引用:" heading, parent content, and date
    await expect(sharedPage.locator('text=引用')).toBeVisible()
    await expect(sharedPage.locator('textarea')).toBeVisible()
  })

  test('引用を作成 → 引用元ノートの詳細に引用が一覧表示される', async () => {
    const quoteText = `Quote content ${ts}`

    await sharedPage.goto(`/notes/new?quote=${parentNoteId}`)
    await sharedPage.locator('textarea').fill(quoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    await sharedPage.goto(`/notes/${parentNoteId}`)

    // ReferencingNotesList shows "引用 (N)"
    await expect(sharedPage.locator('text=/引用 \\(\\d+\\)/')).toBeVisible({ timeout: 10000 })
  })

  test('引用ノートに「引用元」インジケータが表示される', async () => {
    // Quote note detail shows a RepostIndicator box with the original note content
    await sharedPage.goto('/')
    const quoteText = `Quote content ${ts}`
    const quoteCard = await waitForNoteCard(sharedPage, quoteText)
    const quoteNoteId = await getNoteId(quoteCard)

    await sharedPage.goto(`/notes/${quoteNoteId}`)
    // RepostIndicator renders the original note's content in a bordered box
    await expect(sharedPage.locator(`text=${parentNoteText}`)).toBeVisible({ timeout: 10000 })
  })
})
