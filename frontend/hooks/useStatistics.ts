'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import type { Note, NoteWithQuoteCount, NoteWithReplyCount } from '@/types/notes'
import type { TagInfo } from '@/hooks/useTags'

/**
 * Returns ISO date strings (YYYY-MM-DD) for statistics time periods relative to today.
 */
export function getStatisticsDates(today: Date = new Date()) {
  function toISODate(d: Date): string {
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  const lastWeek = new Date(today)
  lastWeek.setDate(today.getDate() - 7)

  const lastMonth = new Date(today)
  lastMonth.setMonth(today.getMonth() - 1)

  const lastYear = new Date(today)
  lastYear.setFullYear(today.getFullYear() - 1)

  return {
    yesterday: toISODate(yesterday),
    lastWeek: toISODate(lastWeek),
    lastMonth: toISODate(lastMonth),
    lastYear: toISODate(lastYear),
  }
}

/**
 * Fetches a single random active note for the authenticated user.
 *
 * @returns Query result with a random Note or null
 */
export function useRandomNote() {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.randomNote(),
    staleTime: 5000,
    queryFn: async (): Promise<Note | null> => {
      const { data, error } = await supabase.rpc('get_random_note')
      if (error) throw error
      return (data as Note[] | null)?.[0] ?? null
    },
  })
}

/**
 * Fetches one note created on a specific calendar date (YYYY-MM-DD).
 *
 * Returns the most recent note from that day, or null if none exist.
 * Uses the idx_notes_user_created index for efficient date-range filtering.
 *
 * @param isoDate - Target date in YYYY-MM-DD format, or null to skip the query
 * @returns Query result with a Note or null
 */
export function useNoteOnDate(isoDate: string | null) {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.noteOnDate(isoDate ?? ''),
    enabled: !!isoDate,
    staleTime: 5000,
    queryFn: async (): Promise<Note | null> => {
      if (!isoDate) return null

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const [year, month, day] = isoDate.split('-').map(Number)
      const start = new Date(year, month - 1, day, 0, 0, 0, 0)
      const end = new Date(year, month - 1, day, 23, 59, 59, 999)

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .is('deleted_at', null)
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)

      if (error) throw error
      return (data as Note[])?.[0] ?? null
    },
  })
}

/**
 * Fetches the top N notes ordered by how many times they have been quoted.
 *
 * @param limit - Maximum number of notes to return (default 5)
 * @returns Query result with an array of NoteWithQuoteCount
 */
export function useMostQuotedNotes(limit: number = 5) {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.mostQuoted(limit),
    staleTime: 5000,
    queryFn: async (): Promise<NoteWithQuoteCount[]> => {
      const { data, error } = await supabase.rpc('get_most_quoted_notes', {
        p_limit: limit,
      })
      if (error) throw error
      return (data ?? []) as NoteWithQuoteCount[]
    },
  })
}

/**
 * Fetches the top N notes ordered by number of replies received.
 *
 * @param limit - Maximum number of notes to return (default 5)
 * @returns Query result with an array of NoteWithReplyCount
 */
export function useMostRepliedNotes(limit: number = 5) {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.mostReplied(limit),
    staleTime: 5000,
    queryFn: async (): Promise<NoteWithReplyCount[]> => {
      const { data, error } = await supabase.rpc('get_most_replied_notes', {
        p_limit: limit,
      })
      if (error) throw error
      return (data ?? []) as NoteWithReplyCount[]
    },
  })
}

/**
 * Fetches tags sorted by frequency (descending) for the tag ranking section.
 *
 * Uses get_top_tags_by_frequency RPC which orders by frequency DESC server-side.
 *
 * @param limit - Maximum number of tags to return (default 10)
 * @returns Query result with TagInfo array sorted by frequency
 */
export function useTagRanking(limit: number = 10) {
  const supabase = createClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: noteKeys.tagRanking(limit),
    staleTime: 5000,
    queryFn: async (): Promise<TagInfo[]> => {
      const { data, error } = await supabase.rpc('get_top_tags_by_frequency', {
        p_limit: limit,
      })
      if (error) throw error
      return (data ?? []) as TagInfo[]
    },
  })

  return { data: data ?? [], isLoading, isError }
}
