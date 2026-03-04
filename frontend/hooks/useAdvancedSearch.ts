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
 * Parse search query string into structured filters.
 *
 * Supports keywords, hashtags, dates, and advanced search operators.
 *
 * @param queryString - Raw search query string
 * @returns Parsed query with filters and validation status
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

export function toLocalDayStart(dateStr: string): string | undefined {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return undefined
  const [year, month, day] = parts
  const date = new Date(year, month - 1, day, 0, 0, 0, 0)
  if (isNaN(date.getTime())) return undefined
  return date.toISOString()
}

export function toLocalDayEnd(dateStr: string): string | undefined {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return undefined
  const [year, month, day] = parts
  const date = new Date(year, month - 1, day, 23, 59, 59, 999)
  if (isNaN(date.getTime())) return undefined
  return date.toISOString()
}

/**
 * Convert parsed filters to search parameters for the RPC function.
 *
 * Transforms parsed filters into the format expected by search_notes_advanced RPC.
 *
 * @param filters - Array of parsed filters from query string
 * @returns Search parameters for database query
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
        if (filter.comparison === '>') {
          dateStart = toLocalDayStart(filter.value)
        } else if (filter.comparison === '>=') {
          dateStart = toLocalDayStart(filter.value)
        } else if (filter.comparison === '<') {
          dateEnd = toLocalDayStart(filter.value)
        } else if (filter.comparison === '<=') {
          dateEnd = toLocalDayEnd(filter.value)
        } else if (filter.comparison === '=') {
          // For exact date match, search within that local day
          dateStart = toLocalDayStart(filter.value)
          dateEnd = toLocalDayEnd(filter.value)
        }
        break
      case 'dateRange':
        dateStart = toLocalDayStart(filter.value)
        dateEnd = filter.endValue ? toLocalDayEnd(filter.endValue) : undefined
        break
    }
  }

  return { keywords, tags, dateStart, dateEnd, operator }
}

/**
 * Hook for advanced search functionality.
 *
 * Parses search queries and retrieves notes matching keywords, tags, and date ranges.
 *
 * @param query - Search query string (keywords and #tags)
 * @param datePicker - Optional date range from calendar picker (YYYY-MM-DD strings)
 * @returns Search result with parsed query, search params, and query state
 */
export function useAdvancedSearch(
  query: string,
  datePicker?: { dateStart?: string; dateEnd?: string }
) {
  const supabase = createClient()

  // Parse the query string
  const parsedQuery = useMemo(() => parseQuery(query), [query])
  const searchParams = useMemo(
    () => filtersToParams(parsedQuery.filters),
    [parsedQuery.filters]
  )

  const cacheKey = JSON.stringify({
    query,
    dateStart: datePicker?.dateStart ?? '',
    dateEnd: datePicker?.dateEnd ?? '',
  })

  const result = useQuery({
    queryKey: noteKeys.search(cacheKey, 'advanced'),
    queryFn: async () => {
      // Parse query directly inside queryFn to avoid stale closure references
      const parsed = parseQuery(query)
      const params = filtersToParams(parsed.filters)

      // Date picker values override text-parsed date values
      const effectiveDateStart = datePicker?.dateStart
        ? toLocalDayStart(datePicker.dateStart) ?? params.dateStart
        : params.dateStart

      const effectiveDateEnd = datePicker?.dateEnd
        ? toLocalDayEnd(datePicker.dateEnd) ?? params.dateEnd
        : params.dateEnd

      // Check if we have any actual filters
      const hasFilters =
        params.keywords.length > 0 ||
        params.tags.length > 0 ||
        effectiveDateStart ||
        effectiveDateEnd

      if (!hasFilters) {
        return [] as Note[]
      }

      // Check authentication - return empty if not authenticated
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return [] as Note[]
      }

      const rpcParams = {
        p_keywords: params.keywords,
        p_tags: params.tags,
        p_date_start: effectiveDateStart || null,
        p_date_end: effectiveDateEnd || null,
        p_operator: params.operator
      }

      const { data, error } = await supabase.rpc('search_notes_advanced', rpcParams)

      if (error) throw error
      return (data || []) as Note[]
    },
    enabled: !!query.trim() || !!datePicker?.dateStart || !!datePicker?.dateEnd
  })

  return {
    ...result,
    parsedQuery,
    searchParams
  }
}
