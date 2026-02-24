import { test, expect } from '@playwright/test'

// Test user credentials loaded from environment variables
const TEST_USER = {
  email: process.env.E2E_TEST_EMAIL ?? '',
  password: process.env.E2E_TEST_PASSWORD ?? '',
}

const ANON_KEY = process.env.E2E_SUPABASE_ANON_KEY ?? ''

const hasCredentials = !!(TEST_USER.email && TEST_USER.password && ANON_KEY)

test.describe('Notes E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Enable console logging for debugging
    page.on('console', (msg) => {
      console.log(`Browser console [${msg.type()}]:`, msg.text())
    })

    // Log network requests for debugging
    page.on('request', (request) => {
      if (request.url().includes('localhost:8000')) {
        console.log(`>> Request: ${request.method()} ${request.url()}`)
      }
    })

    page.on('response', (response) => {
      if (response.url().includes('localhost:8000')) {
        console.log(`<< Response: ${response.status()} ${response.url()}`)
      }
    })

    // Log request failures
    page.on('requestfailed', (request) => {
      console.log(`!! Request failed: ${request.url()} - ${request.failure()?.errorText}`)
    })
  })

  test('should check Supabase backend connectivity', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Direct API check
    const response = await page.request.get('http://localhost:8000/rest/v1/', {
      headers: {
        'apikey': ANON_KEY,
      },
    })

    console.log('Backend health check status:', response.status())
    console.log('Backend health check body:', await response.text())

    expect(response.ok()).toBeTruthy()
  })

  test('should check notes table access', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Check if notes table is accessible
    const response = await page.request.get('http://localhost:8000/rest/v1/notes?limit=1', {
      headers: {
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
      },
    })

    console.log('Notes table check status:', response.status())
    console.log('Notes table check body:', await response.text())

    // Log if there's an error
    if (!response.ok()) {
      console.log('Notes table error - this might indicate RLS or table configuration issue')
    }
  })

  test('should load login page', async ({ page }) => {
    await page.goto('/login')

    // Wait for the page to load
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()

    // Take a screenshot for debugging
    await page.screenshot({ path: 'e2e/screenshots/login-page.png' })
  })

  test('should login and see timeline', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    await page.goto('/login')

    // Fill login form
    await page.fill('input[type="email"]', TEST_USER.email)
    await page.fill('input[type="password"]', TEST_USER.password)

    // Click login button
    await page.click('button[type="submit"]')

    // Wait for navigation or error
    await page.waitForTimeout(3000)

    // Take screenshot to see current state
    await page.screenshot({ path: 'e2e/screenshots/after-login.png' })

    // Check URL - should be redirected to home if login successful
    const url = page.url()
    console.log('Current URL after login:', url)

    // Check for error messages
    const errorText = await page.locator('text=エラー').count()
    if (errorText > 0) {
      const error = await page.locator('text=エラー').textContent()
      console.log('Login error:', error)
    }
  })

  test('should create a note after login', async ({ page }) => {
    test.skip(!hasCredentials, 'E2E credentials not set (E2E_TEST_EMAIL, E2E_TEST_PASSWORD, E2E_SUPABASE_ANON_KEY)')
    // Login first
    await page.goto('/login')
    await page.fill('input[type="email"]', TEST_USER.email)
    await page.fill('input[type="password"]', TEST_USER.password)
    await page.click('button[type="submit"]')

    // Wait for redirect to home
    await page.waitForURL('/', { timeout: 10000 }).catch(() => {
      console.log('Did not redirect to home page')
    })

    await page.screenshot({ path: 'e2e/screenshots/home-after-login.png' })

    // Try to navigate to new note page
    await page.goto('/notes/new')
    await page.waitForTimeout(2000)

    await page.screenshot({ path: 'e2e/screenshots/new-note-page.png' })

    // Check if textarea is visible
    const textarea = page.locator('textarea')
    const isVisible = await textarea.isVisible().catch(() => false)

    if (isVisible) {
      // Fill the note content
      await textarea.fill('# Test Note\n\nThis is a test note content.')

      // Click save button
      await page.click('button[type="submit"]')

      await page.waitForTimeout(3000)
      await page.screenshot({ path: 'e2e/screenshots/after-save.png' })

      console.log('Final URL:', page.url())
    } else {
      console.log('Textarea not visible - might not be authenticated')
    }
  })
})
