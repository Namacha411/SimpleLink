'use client'

import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import {
  parseSearchInputQuery,
  type Expression,
  type FieldSchema,
  type SearchTerm,
  type FieldValue,
  type RangeExpression,
  type And,
  type Or,
  type ValidationError
} from 'search-input-query-parser'
import { createClient } from '@/lib/supabase'
import { noteKeys } from '@/lib/queryClient'
import type { Note } from '@/types/notes'
import type { ParsedQuery, ParsedFilter, AdvancedSearchParams } from '@/types/search'

// Define field schemas for the parser
const fieldSchemas: FieldSchema[] = [
  { name: 'content', type: 'string' },
  { name: 'date', type: 'date' }
]

/**
 * Parse search query string into structured filters
 */
export function parseQuery(queryString: string): ParsedQuery {
  if (!queryString.trim()) {
    return {
      filters: [],
      rawQuery: queryString,
      isValid: true
    }
  }

  const filters: ParsedFilter[] = []

  try {
    const result = parseSearchInputQuery(queryString, fieldSchemas)

    if (result.type === 'SEARCH_QUERY_ERROR') {
      return {
        filters: [],
        rawQuery: queryString,
        isValid: false,
        errorMessage: result.errors.map((e: ValidationError) => e.message).join(', ')
      }
    }

    // Process the parsed expression recursively
    const processExpression = (expr: Expression, operator: 'AND' | 'OR' = 'AND'): void => {
      switch (expr.type) {
        case 'AND': {
          const andExpr = expr as And
          processExpression(andExpr.left, 'AND')
          processExpression(andExpr.right, 'AND')
          break
        }
        case 'OR': {
          const orExpr = expr as Or
          processExpression(orExpr.left, 'OR')
          processExpression(orExpr.right, 'OR')
          break
        }
        case 'NOT': {
          // For now, skip NOT expressions (could be enhanced later)
          break
        }
        case 'SEARCH_TERM': {
          const termExpr = expr as SearchTerm
          const value = termExpr.value
          // Check if it's a hashtag
          if (value.startsWith('#')) {
            filters.push({
              type: 'tag',
              value: value.slice(1),
              operator
            })
          } else {
            filters.push({
              type: 'keyword',
              value: value,
              operator
            })
          }
          break
        }
        case 'FIELD_VALUE': {
          const fieldExpr = expr as FieldValue
          if (fieldExpr.field.value === 'date') {
            filters.push({
              type: 'date',
              value: fieldExpr.value.value,
              comparison: '=',
              operator
            })
          }
          break
        }
        case 'RANGE': {
          const rangeExpr = expr as RangeExpression
          if (rangeExpr.field.value === 'date') {
            const comparisonMap: Record<string, ParsedFilter['comparison']> = {
              '>': '>',
              '<': '<',
              '>=': '>=',
              '<=': '<='
            }
            if (rangeExpr.operator === 'BETWEEN' && rangeExpr.value2) {
              // Handle BETWEEN as a date range
              filters.push({
                type: 'dateRange',
                value: rangeExpr.value.value,
                endValue: rangeExpr.value2.value,
                operator
              })
            } else {
              filters.push({
                type: 'date',
                value: rangeExpr.value.value,
                comparison: comparisonMap[rangeExpr.operator] || '=',
                operator
              })
            }
          }
          break
        }
        case 'WILDCARD':
        case 'IN':
          // Skip these for now
          break
      }
    }

    if (result.expression) {
      processExpression(result.expression)
    }

    return {
      filters,
      rawQuery: queryString,
      isValid: true
    }
  } catch {
    // Fallback: treat the entire query as a simple keyword search
    return {
      filters: [{
        type: 'keyword',
        value: queryString.trim(),
        operator: 'AND'
      }],
      rawQuery: queryString,
      isValid: true
    }
  }
}

/**
 * Convert parsed filters to search parameters for the RPC function
 */
export function filtersToParams(filters: ParsedFilter[]): AdvancedSearchParams {
  const keywords: string[] = []
  const tags: string[] = []
  let dateStart: string | undefined
  let dateEnd: string | undefined
  let operator: 'AND' | 'OR' = 'AND'

  for (const filter of filters) {
    if (filter.operator) {
      operator = filter.operator
    }

    switch (filter.type) {
      case 'keyword':
        keywords.push(filter.value)
        break
      case 'tag':
        tags.push(filter.value)
        break
      case 'date':
        if (filter.comparison === '>' || filter.comparison === '>=') {
          dateStart = filter.value
        } else if (filter.comparison === '<' || filter.comparison === '<=') {
          dateEnd = filter.value
        } else if (filter.comparison === '=') {
          // For exact date match, search within that day
          dateStart = filter.value
          dateEnd = filter.value + 'T23:59:59.999Z'
        }
        break
      case 'dateRange':
        dateStart = filter.value
        dateEnd = filter.endValue
        break
    }
  }

  return { keywords, tags, dateStart, dateEnd, operator }
}

/**
 * Hook for advanced search functionality
 */
export function useAdvancedSearch(query: string) {
  const supabase = createClient()

  // Parse the query string
  const parsedQuery = useMemo(() => parseQuery(query), [query])
  const searchParams = useMemo(
    () => filtersToParams(parsedQuery.filters),
    [parsedQuery.filters]
  )

  const result = useQuery({
    queryKey: noteKeys.search(query, 'advanced'),
    queryFn: async () => {
      if (!query.trim()) {
        return [] as Note[]
      }

      // Parse query directly inside queryFn to avoid stale closure references
      const parsed = parseQuery(query)
      const params = filtersToParams(parsed.filters)
      console.log('[useAdvancedSearch] Parsed query:', parsed)
      console.log('[useAdvancedSearch] Converted params:', params)

      // Check if we have any actual filters
      const hasFilters =
        params.keywords.length > 0 ||
        params.tags.length > 0 ||
        params.dateStart ||
        params.dateEnd

      if (!hasFilters) {
        return [] as Note[]
      }

      const userId = (await supabase.auth.getUser()).data.user?.id
      const rpcParams = {
        p_user_id: userId,
        p_keywords: params.keywords,
        p_tags: params.tags,
        p_date_start: params.dateStart || null,
        p_date_end: params.dateEnd || null,
        p_operator: params.operator
      }
      console.log('[useAdvancedSearch] RPC params:', rpcParams)

      const { data, error } = await supabase.rpc('search_notes_advanced', rpcParams)

      if (error) throw error
      return (data || []) as Note[]
    },
    enabled: !!query.trim()
  })

  return {
    ...result,
    parsedQuery,
    searchParams
  }
}
