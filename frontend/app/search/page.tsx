'use client'

import { Suspense, useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { HelpCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SearchResults } from '@/components/search/SearchResults'
import { SearchFilters, SearchSyntaxHelp } from '@/components/search/SearchFilters'
import { DateRangePicker } from '@/components/search/DateRangePicker'
import { useAdvancedSearch, parseQuery } from '@/hooks/useAdvancedSearch'
import { RecentTags } from '@/components/tags/RecentTags'

function SearchContent() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const initialQuery = searchParams.get('q') || ''
  const initialDateStart = searchParams.get('date_start') || ''
  const initialDateEnd = searchParams.get('date_end') || ''

  const [inputValue, setInputValue] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)
  const [dateStart, setDateStart] = useState(initialDateStart)
  const [dateEnd, setDateEnd] = useState(initialDateEnd)
  const [showSyntaxHelp, setShowSyntaxHelp] = useState(false)

  // Parse text input for keywords/tags only (ignore any date filters typed in text box)
  const parsedQuery = useMemo(() => {
    const parsed = parseQuery(query)
    const textOnlyFilters = parsed.filters.filter(
      f => f.type === 'keyword' || f.type === 'tag'
    )
    return { ...parsed, filters: textOnlyFilters }
  }, [query])

  // Strip date: tokens so display filters and actual search are in sync
  const queryForSearch = useMemo(() => {
    return query.replace(/\bdate:[^\s]+/g, '').trim()
  }, [query])

  const { data: notes, isLoading, isError } = useAdvancedSearch(queryForSearch, {
    dateStart: dateStart || undefined,
    dateEnd: dateEnd || undefined,
  })

  const hasAnyFilter = !!query.trim() || !!dateStart || !!dateEnd

  // Update URL when search params change
  const updateURL = useCallback((q: string, ds: string, de: string) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (ds) params.set('date_start', ds)
    if (de) params.set('date_end', de)
    const newURL = params.toString() ? `/search?${params.toString()}` : '/search'
    router.replace(newURL, { scroll: false })
  }, [router])

  // Debounce text search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(inputValue)
      updateURL(inputValue, dateStart, dateEnd)
    }, 300)

    return () => clearTimeout(timer)
  }, [inputValue, dateStart, dateEnd, updateURL])

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const handleDateStartChange = (value: string) => {
    setDateStart(value)
    updateURL(query, value, dateEnd)
  }

  const handleDateEndChange = (value: string) => {
    setDateEnd(value)
    updateURL(query, dateStart, value)
  }

  const handleTagClick = (tag: string) => {
    const tagToken = `#${tag}`
    const newValue = inputValue.trim()
      ? `${inputValue.trim()} ${tagToken}`
      : tagToken
    setInputValue(newValue)
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">検索</h1>

            <div className="space-y-4">
              <Input
                type="text"
                placeholder="キーワードまたは #タグ を入力..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full"
              />

              <DateRangePicker
                dateStart={dateStart}
                dateEnd={dateEnd}
                onDateStartChange={handleDateStartChange}
                onDateEndChange={handleDateEndChange}
              />

              <div className="flex items-center justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSyntaxHelp(!showSyntaxHelp)}
                >
                  <HelpCircle className="h-4 w-4 mr-1" />
                  構文ヘルプ
                </Button>
              </div>

              {showSyntaxHelp && (
                <SearchSyntaxHelp />
              )}

              {parsedQuery.filters.length > 0 && (
                <SearchFilters filters={parsedQuery.filters} />
              )}

              {!parsedQuery.isValid && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-lg">
                  検索構文エラー: {parsedQuery.errorMessage}
                </div>
              )}

              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">最近使ったタグ</p>
                <RecentTags onTagClick={handleTagClick} limit={10} />
              </div>
            </div>

            <div className="mt-6">
              <SearchResults
                notes={notes}
                isLoading={isLoading}
                isError={isError}
                query={query}
                hasDateFilter={!!dateStart || !!dateEnd}
              />
            </div>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  )
}
