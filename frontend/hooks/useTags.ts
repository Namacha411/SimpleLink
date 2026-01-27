'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'

/**
 * Tag information with frequency and usage data.
 */
export interface TagInfo {
  tag: string
  frequency: number
  last_used: string
}

/**
 * Query key factory for tag queries.
 */
export const tagKeys = {
  all: ['tags'] as const,
  recent: (limit: number) => [...tagKeys.all, 'recent', limit] as const,
}

/**
 * Fetch recent tags with usage frequency.
 *
 * @param limit - Maximum number of tags to return
 * @returns Query result with array of TagInfo objects
 */
export function useRecentTags(limit: number = 10) {
  const supabase = createClient()

  return useQuery({
    queryKey: tagKeys.recent(limit),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return []

      const { data, error } = await supabase.rpc('get_recent_tags', {
        p_user_id: user.id,
        p_limit: limit
      })

      if (error) throw error
      return data as TagInfo[]
    },
  })
}
