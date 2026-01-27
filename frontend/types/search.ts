/**
 * Search type enumeration.
 *
 * Determines search method: full-text, tag, title, or advanced.
 */
export type SearchType = 'fulltext' | 'tag' | 'title' | 'advanced'

/**
 * Parsed search filter from query string.
 *
 * Represents a single filter condition from advanced search.
 */
export interface ParsedFilter {
  type: 'keyword' | 'tag' | 'date' | 'dateRange'
  value: string
  operator?: 'AND' | 'OR'
  comparison?: '=' | '>' | '<' | '>=' | '<='
  endValue?: string
}

/**
 * Parsed search query with filters.
 *
 * Result of parsing a query string into structured filters.
 */
export interface ParsedQuery {
  filters: ParsedFilter[]
  rawQuery: string
  isValid: boolean
  errorMessage?: string
}

/**
 * Parameters for advanced search RPC function.
 *
 * Transformed from ParsedFilter array for database query.
 */
export interface AdvancedSearchParams {
  keywords: string[]
  tags: string[]
  dateStart?: string
  dateEnd?: string
  operator: 'AND' | 'OR'
}
