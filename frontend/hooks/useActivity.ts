'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'

/**
 * Activity day data for GitHub-style activity calendar.
 */
export interface ActivityDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

/**
 * Calculate activity level based on count relative to max.
 *
 * @param count - Number of notes on a day
 * @param maxCount - Maximum notes in any day
 * @returns Activity level from 0 (none) to 4 (most)
 */
function calculateLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0
  if (maxCount === 0) return 0
  const ratio = count / maxCount
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

/**
 * Hook for activity data over the past year.
 *
 * Fetches daily note counts and calculates activity levels for calendar display.
 *
 * @returns Query result with activity data, total notes, and active days
 */
export function useActivityData() {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.activity(),
    queryFn: async () => {
      const endDate = new Date()
      const startDate = new Date()
      startDate.setFullYear(startDate.getFullYear() - 1)

      const { data, error } = await supabase
        .from('notes')
        .select('created_at')
        .is('deleted_at', null)
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString())

      if (error) throw error

      const countByDate: Record<string, number> = {}

      for (const note of data || []) {
        const date = new Date(note.created_at).toISOString().split('T')[0]
        countByDate[date] = (countByDate[date] || 0) + 1
      }

      const activities: ActivityDay[] = []
      const current = new Date(startDate)
      const maxCount = Math.max(...Object.values(countByDate), 0)

      while (current <= endDate) {
        const dateStr = current.toISOString().split('T')[0]
        const count = countByDate[dateStr] || 0
        activities.push({
          date: dateStr,
          count,
          level: calculateLevel(count, maxCount),
        })
        current.setDate(current.getDate() + 1)
      }

      return {
        activities,
        totalNotes: data?.length || 0,
        activeDays: Object.keys(countByDate).length,
      }
    },
  })
}
