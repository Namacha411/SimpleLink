'use client'

import { useRouter } from 'next/navigation'
import { useQuotingNotes, useReplyNotes } from '@/hooks/useNotes'
import type { Note } from '@/types/notes'

interface NoteCardProps {
  note: Note
  onClick: () => void
}

function NoteCard({ note, onClick }: NoteCardProps) {
  const preview = note.content.replace(/^#\s+.+\n?/, '').trim().slice(0, 100)
  const formattedDate = new Date(note.created_at).toLocaleDateString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors"
    >
      <p className="text-sm text-gray-800 line-clamp-2">{preview || note.content.slice(0, 100)}</p>
      <p className="text-xs text-gray-500 mt-1">{formattedDate}</p>
    </button>
  )
}

interface ReferencingNotesListProps {
  noteId: string
}

export function ReferencingNotesList({ noteId }: ReferencingNotesListProps) {
  const router = useRouter()
  const { data: replies } = useReplyNotes(noteId)
  const { data: quotingNotes } = useQuotingNotes(noteId)

  const hasReplies = replies && replies.length > 0
  const hasQuotes = quotingNotes && quotingNotes.length > 0

  if (!hasReplies && !hasQuotes) {
    return null
  }

  return (
    <div className="border-t border-gray-200 pt-4 mt-4 space-y-4">
      {hasReplies && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">
            このノートへの返信 ({replies.length})
          </h3>
          <div className="space-y-2">
            {replies.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => router.push(`/notes/${note.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {hasQuotes && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">
            このノートを引用しているノート ({quotingNotes.length})
          </h3>
          <div className="space-y-2">
            {quotingNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onClick={() => router.push(`/notes/${note.id}`)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
