export type SearchType = 'fulltext' | 'tag' | 'title' | 'advanced'

export interface ParsedFilter {
  type: 'keyword' | 'tag' | 'date' | 'dateRange'
  value: string
  operator?: 'AND' | 'OR'
  comparison?: '=' | '>' | '<' | '>=' | '<='
  endValue?: string // for date ranges
}

export interface ParsedQuery {
  filters: ParsedFilter[]
  rawQuery: string
  isValid: boolean
  errorMessage?: string
}

export interface AdvancedSearchParams {
  keywords: string[]
  tags: string[]
  dateStart?: string
  dateEnd?: string
  operator: 'AND' | 'OR'
}
