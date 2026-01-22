'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SearchResults } from '@/components/search/SearchResults'
import { useSearchNotes } from '@/hooks/useSearch'
import { RecentTags } from '@/components/tags/RecentTags'
import type { SearchType } from '@/types/search'

function SearchContent() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()

  const initialQuery = searchParams.get('q') || ''
  const initialType = (searchParams.get('type') as SearchType) || 'fulltext'

  const [inputValue, setInputValue] = useState(initialQuery)
  const [query, setQuery] = useState(initialQuery)
  const [searchType, setSearchType] = useState<SearchType>(initialType)

  const { data: notes, isLoading, isError } = useSearchNotes(query, searchType)

  // Update URL when search params change
  const updateURL = useCallback((q: string, type: SearchType) => {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (type !== 'fulltext') params.set('type', type)
    const newURL = params.toString() ? `/search?${params.toString()}` : '/search'
    router.replace(newURL, { scroll: false })
  }, [router])

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(inputValue)
      updateURL(inputValue, searchType)
    }, 300)

    return () => clearTimeout(timer)
  }, [inputValue, searchType, updateURL])

  // Redirect if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const searchTypes: { value: SearchType; label: string }[] = [
    { value: 'fulltext', label: '全文' },
    { value: 'tag', label: 'タグ' },
    { value: 'title', label: 'タイトル' },
  ]

  const handleTypeChange = (type: SearchType) => {
    setSearchType(type)
    updateURL(query, type)
  }

  const handleTagClick = (tag: string) => {
    setInputValue(tag)
    setQuery(tag)
    setSearchType('tag')
    updateURL(tag, 'tag')
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">検索</h1>

            <div className="space-y-4">
              <Input
                type="text"
                placeholder="検索キーワードを入力..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full"
              />

              <div className="flex gap-2">
                {searchTypes.map((type) => (
                  <Button
                    key={type.value}
                    variant={searchType === type.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => handleTypeChange(type.value)}
                  >
                    {type.label}
                  </Button>
                ))}
              </div>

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
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  )
}
