'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import type { Note } from '@/types/notes'
import type { SearchType } from '@/types/search'

export function useSearchNotes(query: string, type: SearchType) {
  const supabase = createClient()

  return useQuery({
    queryKey: noteKeys.search(query, type),
    queryFn: async () => {
      if (!query.trim()) {
        return [] as Note[]
      }

      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      let queryBuilder = supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .is('deleted_at', null)

      switch (type) {
        case 'fulltext':
          // PostgreSQL full-text search using to_tsvector
          queryBuilder = queryBuilder.textSearch('content', query, {
            type: 'websearch',
            config: 'english',
          })
          break
        case 'tag':
          // Search for hashtags in content
          queryBuilder = queryBuilder.ilike('content', `%#${query.replace(/^#/, '')}%`)
          break
        case 'title':
          // Search in title_extracted column or content starting with #
          queryBuilder = queryBuilder.ilike('content', `%# ${query}%`)
          break
      }

      const { data, error } = await queryBuilder.order('created_at', { ascending: false })

      if (error) throw error
      return data as Note[]
    },
    enabled: !!query.trim(),
  })
}
