import { describe, it, expect } from 'vitest'
import { getStatisticsDates } from '@/hooks/useStatistics'

describe('getStatisticsDates', () => {
  it('returns correct dates for a typical weekday (2026-03-05)', () => {
    const today = new Date(2026, 2, 5) // March 5, 2026 (local time)
    const result = getStatisticsDates(today)
    expect(result.yesterday).toBe('2026-03-04')
    expect(result.lastWeek).toBe('2026-02-26')
    expect(result.lastMonth).toBe('2026-02-05')
    expect(result.lastYear).toBe('2025-03-05')
  })

  it('lastMonth from March 1 is February 1', () => {
    const today = new Date(2026, 2, 1) // March 1, 2026
    const result = getStatisticsDates(today)
    expect(result.lastMonth).toBe('2026-02-01')
  })

  it('lastMonth from March 31 overflows to March 3 (JS Date behavior for Feb 31)', () => {
    const today = new Date(2026, 2, 31) // March 31, 2026
    const result = getStatisticsDates(today)
    // Feb 31 doesn't exist → JavaScript rolls over to March 3
    expect(result.lastMonth).toBe('2026-03-03')
  })

  it('lastYear from leap day Feb 29, 2024 overflows to March 1, 2023', () => {
    const today = new Date(2024, 1, 29) // Feb 29, 2024 (leap year)
    const result = getStatisticsDates(today)
    // Feb 29, 2023 doesn't exist → JavaScript rolls over to March 1
    expect(result.lastYear).toBe('2023-03-01')
  })

  it('uses local date components, not UTC, for date string formatting', () => {
    // new Date(year, month, day) creates a local-time date.
    // toISODate must use getFullYear/getMonth/getDate (local) rather than
    // toISOString() (UTC), which would shift the date in non-UTC timezones.
    const localDate = new Date(2026, 0, 1) // January 1, 2026 (local midnight)
    const result = getStatisticsDates(localDate)
    // All results must reflect local date components
    expect(result.yesterday).toBe('2025-12-31')
    expect(result.lastWeek).toBe('2025-12-25')
    expect(result.lastMonth).toBe('2025-12-01')
    expect(result.lastYear).toBe('2025-01-01')
  })

  it('yesterday crosses year boundary correctly', () => {
    const today = new Date(2026, 0, 1) // January 1, 2026
    const result = getStatisticsDates(today)
    expect(result.yesterday).toBe('2025-12-31')
  })
})
