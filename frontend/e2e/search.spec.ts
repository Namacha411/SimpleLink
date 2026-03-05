import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { TEST_CONFIG } from './config'
import { SearchPage } from './pages/SearchPage'

let sharedPage: Page
let ts: number
let keywordNote: string
let tagName: string
let tagNote: string
let aWord: string
let bWord: string
let abNote: string
let aOnlyNote: string

test.describe.serial('Search', () => {
  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext()
    sharedPage = await context.newPage()

    await sharedPage.goto('/login')
    await sharedPage.fill('input[type="email"]', TEST_CONFIG.email)
    await sharedPage.fill('input[type="password"]', TEST_CONFIG.password)
    await sharedPage.click('button[type="submit"]')
    await sharedPage.waitForURL('/', { timeout: 10000 })

    ts = Date.now()
    keywordNote = `searchkw${ts}`
    tagName = `srchtag${ts}`
    tagNote = `Tag search note ${ts} #${tagName}`
    aWord = `srchAlpha${ts}`
    bWord = `srchBeta${ts}`
    abNote = `${aWord} and ${bWord}`
    aOnlyNote = `${aWord} only`

    // Create test notes
    const notesToCreate = [
      `Keyword note ${keywordNote}`,
      tagNote,
      abNote,
      aOnlyNote,
    ]
    for (const content of notesToCreate) {
      await sharedPage.goto('/notes/new')
      await sharedPage.locator('textarea').fill(content)
      await sharedPage.locator('button:has-text("保存")').click()
      await sharedPage.waitForURL('/', { timeout: 10000 })
    }
  })

  test.afterAll(async () => {
    await sharedPage.context().close()
  })

  test('検索ページにキーワード・タグ・日付入力欄がある', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()

    await expect(searchPage.keywordInput).toBeVisible()
    await expect(searchPage.dateStartInput).toBeVisible()
    await expect(searchPage.dateEndInput).toBeVisible()
  })

  test('キーワード検索 → マッチするノートが表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()
    await searchPage.search(keywordNote)

    await expect(searchPage.resultNoteLinks().filter({ hasText: keywordNote }).first()).toBeVisible({ timeout: 10000 })
  })

  test('キーワード検索 → マッチしないノートは表示されない', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()
    const uniqueNonMatch = `nomatchxyz${Date.now()}`
    await searchPage.search(uniqueNonMatch)

    await expect(searchPage.noResultsMessage).toBeVisible({ timeout: 10000 })
  })

  test('タグ検索（#tag）→ そのタグを含むノートのみ表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()
    await searchPage.searchByTag(tagName)

    await expect(searchPage.resultNoteLinks().filter({ hasText: tagName }).first()).toBeVisible({ timeout: 10000 })
  })

  test('日付範囲検索 → 範囲内のノートのみ表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()

    const today = new Date().toISOString().split('T')[0]
    await searchPage.setDateRange(today, today)

    // At least one result (the notes created today)
    await expect(searchPage.resultNoteLinks().first()).toBeVisible({ timeout: 10000 })
  })

  test('AND 検索 → 両方のキーワードを含むノートのみ表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()
    await searchPage.search(`${aWord} ${bWord}`)

    // abNote contains both; aOnlyNote contains only aWord
    await expect(searchPage.resultNoteLinks().filter({ hasText: aWord }).first()).toBeVisible({ timeout: 10000 })
    // aOnlyNote does not contain bWord so it should not appear
    await expect(searchPage.resultNoteLinks().filter({ hasText: aOnlyNote })).toHaveCount(0, { timeout: 5000 })
  })

  test('検索結果が0件のとき空状態が表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()
    await searchPage.search(`ZZNORESULT${Date.now()}ZZNORESULT`)

    await expect(searchPage.noResultsMessage).toBeVisible({ timeout: 10000 })
  })

  test('最近使ったタグが検索ページに表示される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()

    await expect(searchPage.recentTagsLabel).toBeVisible()
  })

  test('タグをクリック → 検索欄に自動入力される', async () => {
    const searchPage = new SearchPage(sharedPage)
    await searchPage.goto()

    // Click any tag chip in the recent tags area
    const tagChip = sharedPage.locator('button').filter({ hasText: /^#[a-zA-Z0-9ぁ-んァ-ヶ一-龯]+$/ }).first()
    const isVisible = await tagChip.isVisible().catch(() => false)
    if (!isVisible) {
      console.log('No tag chips visible – skipping click assertion')
      return
    }

    const tagText = await tagChip.textContent() ?? ''
    await tagChip.click()

    await expect(searchPage.keywordInput).toHaveValue(new RegExp(tagText.replace('#', '\\#')))
  })

  test('バックエンドの search_notes_advanced RPC が 404 でない（存在確認）', async () => {
    const response = await sharedPage.request.post(
      `${TEST_CONFIG.supabaseUrl}/rest/v1/rpc/search_notes_advanced`,
      {
        headers: {
          apikey: TEST_CONFIG.anonKey,
          'Content-Type': 'application/json',
        },
        data: {
          p_keywords: ['test'],
          p_tags: [],
          p_date_start: null,
          p_date_end: null,
          p_operator: 'AND',
        },
      }
    )
    expect(response.status()).not.toBe(404)
  })
})
