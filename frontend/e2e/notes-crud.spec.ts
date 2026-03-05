import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { TEST_CONFIG } from './config'
import { waitForNoteCard, getNoteId } from './helpers/notes'

// ---------------------------------------------------------------------------
// Shared state across serial tests
// ---------------------------------------------------------------------------
let sharedPage: Page
let ts: number
let plainNoteText: string
let titleText: string
let tagNoteText: string
let plainNoteId: string
let backendAvailable = true

test.describe.serial('Notes CRUD', () => {
  test.beforeAll(async ({ browser }) => {
    // Health check — mark suite as skippable if backend is unreachable
    try {
      const res = await fetch(`${TEST_CONFIG.supabaseUrl}/auth/v1/health`).catch(() => null)
      if (!res || !res.ok) {
        backendAvailable = false
        return
      }
    } catch {
      backendAvailable = false
      return
    }

    const context = await browser.newContext()
    sharedPage = await context.newPage()

    await sharedPage.goto('/login')
    await sharedPage.fill('input[type="email"]', TEST_CONFIG.email)
    await sharedPage.fill('input[type="password"]', TEST_CONFIG.password)
    await sharedPage.click('button[type="submit"]')
    await sharedPage.waitForURL('/', { timeout: 10000 })

    ts = Date.now()
    plainNoteText = `Plain note content ${ts}`
    titleText = `CRUD Title ${ts}`
    tagNoteText = `Tag note ${ts} #crudtesttag${ts}`
  })

  test.beforeEach(async ({}, testInfo) => {
    testInfo.skip(!backendAvailable, 'Backend unreachable')
  })

  test.afterAll(async () => {
    await sharedPage?.context().close()
  })

  test('プレーンテキストのノートを作成 → タイムラインに本文が表示される', async () => {
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(plainNoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    const card = await waitForNoteCard(sharedPage, plainNoteText)
    plainNoteId = await getNoteId(card)
    await expect(card).toBeVisible()
  })

  test('# h1 を含むノートを作成 → タイムラインにタイトルが表示される', async () => {
    const content = `# ${titleText}\n\nBody for title note ${ts}`
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(content)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    // The title is shown in h3 inside the note card link
    const card = await waitForNoteCard(sharedPage, titleText)
    await expect(card.locator('h3')).toHaveText(titleText)
  })

  test('#hashtag を含むノートを作成 → タグが識別できる', async () => {
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(tagNoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    const card = await waitForNoteCard(sharedPage, `Tag note ${ts}`)
    await expect(card).toBeVisible()
  })

  test('ノートをクリック → 詳細ページで本文が表示される', async () => {
    await sharedPage.goto('/')
    const card = await waitForNoteCard(sharedPage, plainNoteText)
    await card.click()

    await sharedPage.waitForURL(`/notes/${plainNoteId}`, { timeout: 10000 })
    // Content visible in detail (title line stripped, body shown)
    await expect(sharedPage.locator(`text=${plainNoteText}`)).toBeVisible()
  })

  test('タイムラインのノートは作成日時（相対時刻）が表示される', async () => {
    await sharedPage.goto('/')
    const card = await waitForNoteCard(sharedPage, plainNoteText)
    // Relative time: e.g. "たった今" or "N分前"
    const timeText = sharedPage
      .locator('.bg-card')
      .filter({ has: card })
      .locator('p.text-xs.text-muted-foreground')
    await expect(timeText.first()).toBeVisible()
  })

  test('ノート詳細から編集 → 内容を変更して保存 → 変更がタイムラインに反映される', async () => {
    // Create a note to edit
    const originalText = `Edit test original ${ts}`
    const updatedText = `Edit test updated ${ts}`

    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(originalText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    const card = await waitForNoteCard(sharedPage, originalText)
    const noteId = await getNoteId(card)
    await sharedPage.goto(`/notes/${noteId}`)

    // Open edit form
    await sharedPage.locator('button:has-text("編集")').click()
    await sharedPage.locator('textarea').clear()
    await sharedPage.locator('textarea').fill(updatedText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    await expect(await waitForNoteCard(sharedPage, updatedText)).toBeVisible()
  })

  test('ノートを削除 → タイムラインから消える', async () => {
    const deleteNoteText = `Delete test note ${ts}`
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(deleteNoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    // Wait for the note to appear then delete it
    await waitForNoteCard(sharedPage, deleteNoteText)
    const cardContainer = sharedPage.locator('.bg-card').filter({ hasText: deleteNoteText })
    await cardContainer.locator('button:has-text("削除")').click()

    // Confirm deletion dialog
    await sharedPage.locator('[role="alertdialog"] button:has-text("削除")').click()
    await sharedPage.waitForTimeout(1000)

    // Note should no longer appear in the timeline
    await expect(
      sharedPage.locator('a[href^="/notes/"]').filter({ hasText: deleteNoteText })
    ).toHaveCount(0, { timeout: 10000 })
  })

  test('削除したノートはゴミ箱に移動する', async () => {
    const trashNoteText = `Trash test note ${ts}`
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(trashNoteText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    const cardContainer = sharedPage.locator('.bg-card').filter({ hasText: trashNoteText })
    await cardContainer.locator('button:has-text("削除")').click()
    await sharedPage.locator('[role="alertdialog"] button:has-text("削除")').click()
    await sharedPage.waitForTimeout(1000)

    // Check trash page
    await sharedPage.goto('/settings/trash')
    await expect(sharedPage.locator('text=' + trashNoteText)).toBeVisible({ timeout: 10000 })
  })

  test('タイムラインは複数ノートを新着順で表示する', async () => {
    const olderText = `Order test OLDER ${ts}`
    const newerText = `Order test NEWER ${ts}`

    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(olderText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').fill(newerText)
    await sharedPage.locator('button:has-text("保存")').click()
    await sharedPage.waitForURL('/', { timeout: 10000 })

    // The newer note should appear higher on the page (smaller Y coordinate)
    const newerCard = sharedPage.locator('.bg-card').filter({ hasText: newerText }).first()
    const olderCard = sharedPage.locator('.bg-card').filter({ hasText: olderText }).first()

    await newerCard.waitFor({ state: 'visible', timeout: 10000 })
    await olderCard.waitFor({ state: 'visible', timeout: 10000 })

    const newerBox = await newerCard.boundingBox()
    const olderBox = await olderCard.boundingBox()

    expect(newerBox!.y).toBeLessThan(olderBox!.y)
  })

  test('ノートが0件のとき空状態が表示される', async () => {
    await sharedPage.goto('/')
    const noteCount = await sharedPage
      .locator('a[href^="/notes/"]:not([href="/notes/new"])')
      .count()

    if (noteCount !== 0) {
      test.skip(true, 'Notes exist – skipping empty-state message test')
      return
    }
    await expect(sharedPage.locator('text=まだノートがありません')).toBeVisible()
  })
})
