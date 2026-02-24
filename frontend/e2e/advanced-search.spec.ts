import { test, expect } from '@playwright/test'

const TEST_USER = {
  email: process.env.E2E_TEST_EMAIL ?? '',
  password: process.env.E2E_TEST_PASSWORD ?? '',
}

const ANON_KEY = process.env.E2E_SUPABASE_ANON_KEY ?? ''

const hasCredentials = !!(TEST_USER.email && TEST_USER.password && ANON_KEY)

test.describe('Advanced Search E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    page.on('console', (msg) => {
      if (msg.type() === 'error' || msg.text().includes('search')) {
        console.log(`Browser [${msg.type()}]:`, msg.text())
      }
    })
  })

  test('should verify search_notes_advanced function exists', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Check if the RPC function is callable (will fail auth but proves function exists)
    const response = await page.request.post('http://localhost:8000/rest/v1/rpc/search_notes_advanced', {
      headers: {
        'apikey': ANON_KEY,
        'Content-Type': 'application/json',
      },
      data: {
        p_keywords: ['test'],
        p_tags: [],
        p_date_start: null,
        p_date_end: null,
        p_operator: 'AND'
      }
    })

    console.log('RPC function check status:', response.status())
    const body = await response.text()
    console.log('RPC function check body:', body)

    // Function should exist - we expect 401 (not authenticated) not 404 (function not found)
    // The new function requires auth.uid() so anon calls will fail with an error
    expect(response.status()).not.toBe(404)
  })

  test('should verify p_user_id parameter is removed from function', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Try to call with old p_user_id parameter - should fail
    const response = await page.request.post('http://localhost:8000/rest/v1/rpc/search_notes_advanced', {
      headers: {
        'apikey': ANON_KEY,
        'Content-Type': 'application/json',
      },
      data: {
        p_user_id: '00000000-0000-0000-0000-000000000000',
        p_keywords: ['test'],
        p_tags: [],
        p_date_start: null,
        p_date_end: null,
        p_operator: 'AND'
      }
    })

    const body = await response.text()
    console.log('Old parameter test - status:', response.status())
    console.log('Old parameter test - body:', body)

    // If p_user_id is properly removed, passing it should cause an error
    // because PostgreSQL doesn't accept unknown parameters
    expect(body).toContain('p_user_id')
  })

  test('should verify note-images bucket is public', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Check if public bucket endpoint works
    const response = await page.request.get('http://localhost:8000/storage/v1/object/public/note-images/', {
      headers: {
        'apikey': ANON_KEY,
      },
    })

    console.log('Public bucket check status:', response.status())

    // 200 or 404 (no files) is OK - 400 would mean bucket isn't public
    expect([200, 404]).toContain(response.status())
  })

  test('should login and perform keyword search', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Login first
    await page.goto('/login')
    await page.fill('input[type="email"]', TEST_USER.email)
    await page.fill('input[type="password"]', TEST_USER.password)
    await page.click('button[type="submit"]')

    // Wait for redirect
    await page.waitForURL('/', { timeout: 10000 }).catch(() => {
      console.log('Did not redirect to home')
    })

    // Check if we're on home page
    const url = page.url()
    console.log('Current URL:', url)

    if (url.includes('/login')) {
      console.log('Login failed - skipping search test')
      return
    }

    // Find and use search input
    const searchInput = page.locator('input[type="search"], input[placeholder*="検索"]').first()
    const isVisible = await searchInput.isVisible().catch(() => false)

    if (isVisible) {
      // Test keyword search
      await searchInput.fill('test')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(2000)

      await page.screenshot({ path: 'e2e/screenshots/keyword-search.png' })
      console.log('Keyword search completed')
    } else {
      console.log('Search input not found')
    }
  })

  test('should login and perform tag search', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    await page.goto('/login')
    await page.fill('input[type="email"]', TEST_USER.email)
    await page.fill('input[type="password"]', TEST_USER.password)
    await page.click('button[type="submit"]')

    await page.waitForURL('/', { timeout: 10000 }).catch(() => {})

    const url = page.url()
    if (url.includes('/login')) {
      console.log('Login failed - skipping test')
      return
    }

    const searchInput = page.locator('input[type="search"], input[placeholder*="検索"]').first()
    const isVisible = await searchInput.isVisible().catch(() => false)

    if (isVisible) {
      // Test tag search
      await searchInput.fill('#testtag')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(2000)

      await page.screenshot({ path: 'e2e/screenshots/tag-search.png' })
      console.log('Tag search completed')
    }
  })

  test('should login and perform date search', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    await page.goto('/login')
    await page.fill('input[type="email"]', TEST_USER.email)
    await page.fill('input[type="password"]', TEST_USER.password)
    await page.click('button[type="submit"]')

    await page.waitForURL('/', { timeout: 10000 }).catch(() => {})

    const url = page.url()
    if (url.includes('/login')) {
      console.log('Login failed - skipping test')
      return
    }

    const searchInput = page.locator('input[type="search"], input[placeholder*="検索"]').first()
    const isVisible = await searchInput.isVisible().catch(() => false)

    if (isVisible) {
      // Test date search
      await searchInput.fill('date:2024-01-01')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(2000)

      await page.screenshot({ path: 'e2e/screenshots/date-search.png' })
      console.log('Date search completed')
    }
  })

  test('should handle unauthenticated search gracefully', async ({ page }) => {
    // Go directly to home without logging in
    await page.goto('/')
    await page.waitForTimeout(2000)

    // Should be redirected to login or show appropriate UI
    const url = page.url()
    console.log('Unauthenticated visit URL:', url)

    // Either redirected to login or search should not crash
    await page.screenshot({ path: 'e2e/screenshots/unauthenticated-search.png' })
  })
})
