'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MessageCircle } from 'lucide-react'
import { useQuotingNotes, useReplyNotes } from '@/hooks/useNotes'
import { getPreview } from '@/lib/markdown'
import { cn } from '@/lib/utils'
import type { Note } from '@/types/notes'
import { NoteCard } from './NoteCard'

interface ReplyThreadItemProps {
  reply: Note
  isLast: boolean
}

function ReplyThreadItem({ reply, isLast }: ReplyThreadItemProps) {
  const router = useRouter()
  const { data: subReplies } = useReplyNotes(reply.id)
  const hasSubReplies = subReplies && subReplies.length > 0

  const preview = getPreview(reply.content, 150)
  const formattedDate = new Date(reply.created_at).toLocaleDateString('ja-JP', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="flex gap-3">
      {/* スレッドコネクター縦線 */}
      <div className="flex flex-col items-center w-5 shrink-0">
        <div
          className={cn(
            'w-px bg-border',
            isLast && !hasSubReplies ? 'h-2 flex-none' : 'flex-1'
          )}
        />
      </div>

      {/* 返信本文 */}
      <div className="flex-1 pb-4">
        <Link
          href={`/notes/${reply.id}`}
          className="block rounded-md p-2 -mx-2 hover:bg-muted/50 transition-colors"
        >
          <p className="text-sm text-foreground whitespace-pre-wrap break-words line-clamp-3">
            {preview}
          </p>
          <p className="text-xs text-muted-foreground mt-1">{formattedDate}</p>
        </Link>

        {/* 深さ2以上の返信が存在する場合 */}
        {hasSubReplies && (
          <button
            type="button"
            onClick={() => router.push(`/notes/${reply.id}`)}
            className="mt-1 text-xs text-blue-500 hover:text-blue-600 hover:underline flex items-center gap-1 transition-colors"
          >
            <MessageCircle className="w-3 h-3" />
            続きを表示 ({subReplies.length}件の返信)
          </button>
        )}
      </div>
    </div>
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
    <div className="border-t border-gray-200 pt-4 mt-4 space-y-6">
      {hasReplies && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-3">
            返信 ({replies.length})
          </h3>
          {/* スレッド表示: 左ボーダーラインでツリー構造を示す */}
          <div className="relative pl-2 border-l-2 border-border">
            {replies.map((reply, index) => (
              <ReplyThreadItem
                key={reply.id}
                reply={reply}
                isLast={index === replies.length - 1}
              />
            ))}
          </div>
        </div>
      )}

      {hasQuotes && (
        <div>
          <h3 className="text-sm font-semibold text-gray-600 mb-2">
            引用 ({quotingNotes.length})
          </h3>
          <div className="space-y-2">
            {quotingNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
