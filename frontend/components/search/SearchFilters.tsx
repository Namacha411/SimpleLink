'use client'

import { X, Hash, Calendar, Type } from 'lucide-react'
import type { ParsedFilter } from '@/types/search'

interface SearchFiltersProps {
  filters: ParsedFilter[]
  onRemoveFilter?: (index: number) => void
}

function getFilterLabel(filter: ParsedFilter): string {
  switch (filter.type) {
    case 'keyword':
      return filter.value
    case 'tag':
      return `#${filter.value}`
    case 'date': {
      const comparisonLabels: Record<string, string> = {
        '=': '',
        '>': '以降: ',
        '<': '以前: ',
        '>=': '以降: ',
        '<=': '以前: '
      }
      return `${comparisonLabels[filter.comparison || '=']}${filter.value}`
    }
    default:
      return filter.value
  }
}

function getFilterIcon(filter: ParsedFilter) {
  switch (filter.type) {
    case 'tag':
      return <Hash className="h-3 w-3" />
    case 'date':
      return <Calendar className="h-3 w-3" />
    default:
      return <Type className="h-3 w-3" />
  }
}

function getFilterColor(filter: ParsedFilter): string {
  switch (filter.type) {
    case 'tag':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
    case 'date':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
  }
}

export function SearchFilters({ filters, onRemoveFilter }: SearchFiltersProps) {
  if (filters.length === 0) {
    return null
  }

  // Group filters by operator
  const hasAndOperator = filters.some(f => f.operator === 'AND')
  const hasOrOperator = filters.some(f => f.operator === 'OR')

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-xs text-muted-foreground">適用中:</span>
      {filters.map((filter, index) => (
        <div key={index} className="flex items-center gap-1">
          {index > 0 && (
            <span className="text-xs text-muted-foreground px-1">
              {filter.operator || 'AND'}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getFilterColor(filter)}`}
          >
            {getFilterIcon(filter)}
            <span>{getFilterLabel(filter)}</span>
            {onRemoveFilter && (
              <button
                onClick={() => onRemoveFilter(index)}
                className="ml-1 hover:opacity-70 transition-opacity"
                aria-label={`${getFilterLabel(filter)}を削除`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        </div>
      ))}
      {hasAndOperator && hasOrOperator && (
        <span className="text-xs text-muted-foreground italic">
          (AND/ORが混在)
        </span>
      )}
    </div>
  )
}

export function SearchSyntaxHelp() {
  return (
    <div className="text-xs text-muted-foreground space-y-1 p-3 bg-muted/50 rounded-lg">
      <p className="font-medium mb-2">検索構文:</p>
      <ul className="space-y-1">
        <li><code className="bg-muted px-1 rounded">keyword</code> - キーワード検索</li>
        <li><code className="bg-muted px-1 rounded">word1 AND word2</code> - 両方を含む</li>
        <li><code className="bg-muted px-1 rounded">word1 OR word2</code> - いずれかを含む</li>
        <li><code className="bg-muted px-1 rounded">#tagname</code> - タグ検索</li>
        <li><code className="bg-muted px-1 rounded">date:2024-01-15</code> - 特定日</li>
        <li><code className="bg-muted px-1 rounded">date:&gt;2024-01-01</code> - 指定日以降</li>
        <li><code className="bg-muted px-1 rounded">date:&lt;2024-01-31</code> - 指定日以前</li>
      </ul>
    </div>
  )
}
