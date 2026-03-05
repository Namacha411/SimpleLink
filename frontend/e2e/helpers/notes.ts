import type { Page, Locator } from '@playwright/test'
import { TEST_CONFIG } from '../config'

/** Login the given page with test credentials */
export async function login(page: Page): Promise<void> {
  await page.goto('/login')
  await page.fill('input[type="email"]', TEST_CONFIG.email)
  await page.fill('input[type="password"]', TEST_CONFIG.password)
  await page.click('button[type="submit"]')
  await page.waitForURL('/', { timeout: 10000 })
}

/**
 * Creates a note via /notes/new and waits for redirect to /.
 * Returns the content used (for later lookup).
 */
export async function createNote(page: Page, content: string): Promise<string> {
  await page.goto('/notes/new')
  await page.locator('textarea').fill(content)
  await page.locator('button:has-text("保存")').click()
  await page.waitForURL('/', { timeout: 10000 })
  return content
}

/**
 * Waits for a note card link in the timeline containing the given visible text.
 * Returns the <a> Locator with href="/notes/{id}".
 */
export async function waitForNoteCard(page: Page, text: string): Promise<Locator> {
  const link = page
    .locator('a[href^="/notes/"]:not([href="/notes/new"])')
    .filter({ hasText: text })
  await link.first().waitFor({ state: 'visible', timeout: 15000 })
  return link.first()
}

/**
 * Extracts the note ID from a note card link's href attribute.
 */
export async function getNoteId(noteCard: Locator): Promise<string> {
  const href = (await noteCard.getAttribute('href')) ?? ''
  const match = href.match(/\/notes\/([^/?]+)/)
  return match?.[1] ?? ''
}
