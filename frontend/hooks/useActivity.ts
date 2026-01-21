'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'

export interface ActivityDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

function calculateLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0
  if (maxCount === 0) return 0
  const ratio = count / maxCount
  if (ratio <= 0.25) return 1
  if (ratio <= 0.5) return 2
  if (ratio <= 0.75) return 3
  return 4
}

export function useActivityData() {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.activity(),
    queryFn: async () => {
      // Get date range for the past year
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

      // Count notes by date
      const countByDate: Record<string, number> = {}

      for (const note of data || []) {
        const date = new Date(note.created_at).toISOString().split('T')[0]
        countByDate[date] = (countByDate[date] || 0) + 1
      }

      // Generate all dates in the range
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
