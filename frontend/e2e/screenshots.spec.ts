/**
 * Promotional Screenshot Script
 *
 * Creates demo data and captures 6 screenshots for marketing materials.
 * Output: frontend/.playwright/screenshots/ss-0{1-6}-*.png
 *
 * Run: npx playwright test e2e/screenshots.spec.ts
 */

import { test } from '@playwright/test'
import type { Page } from '@playwright/test'
import path from 'path'
import fs from 'fs'
import { TEST_CONFIG } from './config'
import { waitForNoteCard, getNoteId } from './helpers/notes'

const SCREENSHOTS_DIR = path.join(__dirname, '../.playwright/screenshots')

// ─── Demo content ─────────────────────────────────────────────────────────────

const DEMO = {
  card1: `# 効果的なノート術

## なぜノートを取るのか

情報を整理し、思考を深めるために。記録することで、アイデアを育てる。

## おすすめの方法

- 見出しで構造化する
- タグで横断的に管理する
- 定期的に見直して更新する

**継続が力なり** #アイデア`,

  card2: `# Markdown 記法チートシート

## テキスト装飾

**太字** / *イタリック* / \`インラインコード\`

## コードブロック

\`\`\`typescript
const greet = (name: string): string => {
  return \`こんにちは、\${name}！\`
}
console.log(greet('SimpleLink'))
\`\`\`

## リスト

- 箇条書き
  - ネストもOK
- チェックリストにも対応 #技術`,

  card3: `# 読書メモ：「ゼロ秒思考」

## 学んだこと

頭の中のモヤモヤをすぐに紙に書き出すことで、思考がクリアになる。

> 「書くことは考えること」

1日10分のメモ習慣が、思考力を根本から変える。 #読書 #日記`,

  compact1: `今日のひらめき：ノートとノートをつなぐことで、点が線になり、線が面になる。知識のネットワークを育てていきたい。 #アイデア`,

  compact2: `Rust の所有権システムを完全に理解した！コンパイラのエラーメッセージが的確すぎて、バグを未然に防げる。 #技術 #プログラミング`,

  compact3: `今朝の散歩で気づいたこと。「量より質」ではなく「質 × 量」こそが成長の公式。 #日記`,

  replyParent: `ナレッジ管理の未来について考えてみた。個人の思考をデジタルで拡張し、ノート同士をつなぐ時代が来ている。 #アイデア #技術`,

  reply1: `Zettelkasten のアプローチが特に参考になりますね。ノード間のリンクこそが知識の価値を生む。`,

  reply2: `AI と組み合わせれば、自分の過去の思考を引き出すアシスタントになりそう。可能性が無限大。`,

  editorContent: `# SimpleLinkへようこそ

## Markdownで書く

SimpleLinkは **Markdown** をフルサポートしています。

### 対応する記法

- 見出し（H1〜H6）
- **太字** / *イタリック* / \`インラインコード\`
- 番号なし・番号付きリスト

### コードブロック

\`\`\`typescript
// TypeScriptも美しくハイライト
const note = {
  title: 'はじめてのノート',
  tags: ['アイデア', '技術'],
  content: '知識を積み上げよう',
}
\`\`\`

### タグで整理

\`#タグ名\` と書くだけで自動認識。検索でタグを絞り込めます。 #アイデア #技術`,
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function doLogin(page: Page): Promise<void> {
  await page.goto('/login')
  await page.fill('input[type="email"]', TEST_CONFIG.email)
  await page.fill('input[type="password"]', TEST_CONFIG.password)
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 15000 })
}

async function createNote(page: Page, content: string): Promise<void> {
  await page.goto('/notes/new')
  await page.locator('textarea').fill(content)
  await page.locator('button:has-text("保存")').click()
  await page.waitForURL('/', { timeout: 15000 })
}

async function createReply(page: Page, parentId: string, content: string): Promise<void> {
  await page.goto(`/notes/new?replyTo=${parentId}`)
  await page.locator('textarea').fill(content)
  await page.locator('button:has-text("保存")').click()
  await page.waitForURL('/', { timeout: 15000 })
}

// ─── Test suite ───────────────────────────────────────────────────────────────

let sharedPage: Page
let replyParentId: string

test.describe.serial('Promotional Screenshots', () => {
  test.beforeAll(async ({ browser }) => {
    test.setTimeout(300_000) // 5 min – UI note creation is sequential

    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })

    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    })
    sharedPage = await context.newPage()

    await doLogin(sharedPage)

    // Create card-style notes (title with #)
    await createNote(sharedPage, DEMO.card3)
    await createNote(sharedPage, DEMO.card2)
    await createNote(sharedPage, DEMO.card1)

    // Create compact notes (no title / つぶやき形式)
    await createNote(sharedPage, DEMO.compact3)
    await createNote(sharedPage, DEMO.compact2)
    await createNote(sharedPage, DEMO.compact1)

    // Create reply tree (parent note → 2 replies)
    await createNote(sharedPage, DEMO.replyParent)
    const parentCard = await waitForNoteCard(sharedPage, 'ナレッジ管理の未来')
    replyParentId = await getNoteId(parentCard)
    await createReply(sharedPage, replyParentId, DEMO.reply1)
    await createReply(sharedPage, replyParentId, DEMO.reply2)
  })

  test.afterAll(async () => {
    await sharedPage.context().close()
  })

  // ── Shot 1: Main timeline ──────────────────────────────────────────────────

  test('ss-01: メインタイムライン', async () => {
    await sharedPage.goto('/')
    await sharedPage
      .locator('a[href^="/notes/"]:not([href="/notes/new"])')
      .first()
      .waitFor({ state: 'visible', timeout: 15000 })
    await sharedPage.waitForTimeout(800)

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-01-timeline.png'),
    })
    console.log('✓ ss-01-timeline.png')
  })

  // ── Shot 2: Markdown editor ────────────────────────────────────────────────

  test('ss-02: Markdownエディタ', async () => {
    await sharedPage.goto('/notes/new')
    await sharedPage.locator('textarea').waitFor({ state: 'visible', timeout: 10000 })
    await sharedPage.locator('textarea').fill(DEMO.editorContent)
    await sharedPage.waitForTimeout(300)

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-02-editor.png'),
    })
    console.log('✓ ss-02-editor.png')
  })

  // ── Shot 3: Note detail + replies ─────────────────────────────────────────

  test('ss-03: ノート詳細 + 返信・引用', async () => {
    await sharedPage.goto(`/notes/${replyParentId}`)
    await sharedPage
      .locator('text=/返信 \\(\\d+\\)/')
      .waitFor({ state: 'visible', timeout: 15000 })
    await sharedPage.waitForTimeout(500)

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-03-reply-quote.png'),
    })
    console.log('✓ ss-03-reply-quote.png')
  })

  // ── Shot 4: Advanced search ────────────────────────────────────────────────

  test('ss-04: 高度な検索', async () => {
    await sharedPage.goto('/search')
    await sharedPage
      .locator('input[placeholder*="キーワード"]')
      .waitFor({ state: 'visible', timeout: 10000 })
    await sharedPage.locator('input[placeholder*="キーワード"]').fill('#技術')
    await sharedPage.waitForTimeout(800) // debounce: 300 ms + buffer

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-04-search.png'),
    })
    console.log('✓ ss-04-search.png')
  })

  // ── Shot 5: Activity calendar ──────────────────────────────────────────────

  test('ss-05: アクティビティカレンダー', async () => {
    await sharedPage.goto('/activity')
    await sharedPage
      .locator('text=ノート作成履歴')
      .waitFor({ state: 'visible', timeout: 15000 })
    await sharedPage.waitForTimeout(500)

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-05-activity.png'),
    })
    console.log('✓ ss-05-activity.png')
  })

  // ── Shot 6: Mobile view ────────────────────────────────────────────────────

  test('ss-06: モバイル表示', async () => {
    await sharedPage.setViewportSize({ width: 375, height: 812 })
    await sharedPage.goto('/')
    await sharedPage
      .locator('a[href^="/notes/"]:not([href="/notes/new"])')
      .first()
      .waitFor({ state: 'visible', timeout: 15000 })
    await sharedPage.waitForTimeout(800)

    await sharedPage.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'ss-06-mobile.png'),
    })
    console.log('✓ ss-06-mobile.png')
  })
})
