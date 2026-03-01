import { QueryClient } from '@tanstack/react-query'

/**
 * React Query client instance with default options.
 *
 * Configured with 1-minute stale time and 1 retry for failed queries.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
})

/**
 * Query key factory for note-related queries.
 *
 * Provides structured query keys for React Query cache management.
 */
export const noteKeys = {
  all: ['notes'] as const,
  lists: () => [...noteKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...noteKeys.lists(), filters] as const,
  details: () => [...noteKeys.all, 'detail'] as const,
  detail: (id: string) => [...noteKeys.details(), id] as const,
  search: (query: string, type: string) => [...noteKeys.all, 'search', type, query] as const,
  advancedSearch: (query: string) => [...noteKeys.all, 'search', 'advanced', query] as const,
  activity: () => [...noteKeys.all, 'activity'] as const,
  statistics: () => [...noteKeys.all, 'statistics'] as const,
  randomNote: () => [...noteKeys.statistics(), 'random'] as const,
  noteOnDate: (isoDate: string) => [...noteKeys.statistics(), 'on-date', isoDate] as const,
  mostQuoted: (limit: number) => [...noteKeys.statistics(), 'most-quoted', limit] as const,
  mostReplied: (limit: number) => [...noteKeys.statistics(), 'most-replied', limit] as const,
  tagRanking: (limit: number) => [...noteKeys.statistics(), 'tag-ranking', limit] as const,
}
