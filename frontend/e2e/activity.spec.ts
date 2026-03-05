import { test, expect } from './fixtures/auth'
import { ActivityPage } from './pages/ActivityPage'

test.describe('Activity', () => {
  test('アクティビティページが表示される', async ({ page, authenticatedPage }) => {
    const activityPage = new ActivityPage(page)
    await activityPage.goto()

    await expect(activityPage.heading).toBeVisible()
  })

  test('総ノート数カードが表示される', async ({ page, authenticatedPage }) => {
    const activityPage = new ActivityPage(page)
    await activityPage.goto()

    await expect(activityPage.totalNotesCard).toBeVisible()
  })

  test('アクティブ日数カードが表示される', async ({ page, authenticatedPage }) => {
    const activityPage = new ActivityPage(page)
    await activityPage.goto()

    await expect(activityPage.activeDaysCard).toBeVisible()
  })

  test('アクティビティカレンダー（ヒートマップ）が表示される', async ({ page, authenticatedPage }) => {
    const activityPage = new ActivityPage(page)
    await activityPage.goto()

    await expect(activityPage.calendarHeading).toBeVisible()
  })
})
