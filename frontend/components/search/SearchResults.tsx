'use client'

import { NoteCard } from '@/components/notes/NoteCard'
import type { Note } from '@/types/notes'

interface SearchResultsProps {
  notes: Note[] | undefined
  isLoading: boolean
  isError: boolean
  query: string
  hasDateFilter?: boolean
}

export function SearchResults({ notes, isLoading, isError, query, hasDateFilter }: SearchResultsProps) {
  if (!query.trim() && !hasDateFilter) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        検索キーワードを入力してください
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        検索中...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-12 text-destructive">
        検索中にエラーが発生しました
      </div>
    )
  }

  if (!notes || notes.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        {query.trim() ? `「${query}」に一致する結果はありません` : 'この期間のノートはありません'}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground mb-4">
        {notes.length}件の結果
      </p>
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  )
}
