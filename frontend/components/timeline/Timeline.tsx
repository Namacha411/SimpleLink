'use client'

import { useNotes } from '@/hooks/useNotes'
import { NoteCard } from '@/components/notes/NoteCard'
import { InlineNoteForm } from '@/components/notes/InlineNoteForm'
import { ScrollArea } from '@/components/ui/scroll-area'

export function Timeline() {
  const { data: notes, isLoading, error } = useNotes()

  if (isLoading) {
    return (
      <div>
        <InlineNoteForm />
        <div className="flex items-center justify-center py-8">
          <p className="text-muted-foreground">読み込み中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <InlineNoteForm />
        <div className="flex items-center justify-center py-8">
          <p className="text-destructive">エラーが発生しました</p>
        </div>
      </div>
    )
  }

  if (!notes || notes.length === 0) {
    return (
      <div>
        <InlineNoteForm />
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <p className="text-muted-foreground">まだノートがありません</p>
          <p className="text-sm text-muted-foreground">上のフォームから最初のノートを作成しましょう</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <InlineNoteForm />
      <ScrollArea className="h-[calc(100vh-16rem)]">
        <div className="space-y-0">
          {notes.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
