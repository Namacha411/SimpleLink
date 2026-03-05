'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { RefreshCw } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { NoteCard } from '@/components/notes/NoteCard'
import { noteKeys } from '@/lib/queryClient'
import { hasTitle, extractTitle } from '@/lib/markdown'
import {
  useRandomNote,
  useNoteOnDate,
  useMostQuotedNotes,
  useMostRepliedNotes,
  useTagRanking,
  getStatisticsDates,
} from '@/hooks/useStatistics'
import type { Note, NoteWithQuoteCount, NoteWithReplyCount } from '@/types/notes'
import type { TagInfo } from '@/hooks/useTags'

// ---------------------------------------------------------------------------
// NoteTimePeriodCard
// ---------------------------------------------------------------------------

interface NoteTimePeriodCardProps {
  label: string
  note: Note | null | undefined
  isLoading: boolean
  isError: boolean
  showRefresh?: boolean
}

function NoteTimePeriodCard({
  label,
  note,
  isLoading,
  isError,
  showRefresh = false,
}: NoteTimePeriodCardProps) {
  const queryClient = useQueryClient()

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        {showRefresh && (
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={() => queryClient.invalidateQueries({ queryKey: noteKeys.randomNote() })}
            aria-label="別のノートを表示"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="text-sm text-muted-foreground py-4 text-center">読み込み中...</div>
        )}
        {isError && (
          <div className="text-sm text-destructive py-4 text-center">取得できませんでした</div>
        )}
        {!isLoading && !isError && !note && (
          <div className="text-sm text-muted-foreground py-4 text-center">
            この期間のノートはありません
          </div>
        )}
        {!isLoading && !isError && note && <NoteCard note={note} />}
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// NotesSection
// ---------------------------------------------------------------------------

function NotesSection() {
  const dates = useMemo(() => getStatisticsDates(), [])

  const random = useRandomNote()
  const yesterday = useNoteOnDate(dates.yesterday)
  const lastWeek = useNoteOnDate(dates.lastWeek)
  const lastMonth = useNoteOnDate(dates.lastMonth)
  const lastYear = useNoteOnDate(dates.lastYear)

  const periods: Array<{
    label: string
    query: { data: Note | null | undefined; isLoading: boolean; isError: boolean }
    showRefresh?: boolean
  }> = [
    { label: 'ランダム', query: random, showRefresh: true },
    { label: '昨日', query: yesterday },
    { label: '先週', query: lastWeek },
    { label: '先月', query: lastMonth },
    { label: '去年', query: lastYear },
  ]

  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold mb-4">ノート</h2>
      <div className="space-y-4">
        {periods.map(({ label, query, showRefresh }) => (
          <NoteTimePeriodCard
            key={label}
            label={label}
            note={query.data}
            isLoading={query.isLoading}
            isError={query.isError}
            showRefresh={!!showRefresh}
          />
        ))}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// RankedNoteRow
// ---------------------------------------------------------------------------

function RankedNoteRow({
  rank,
  note,
  count,
  countLabel,
}: {
  rank: number
  note: Note
  count: number
  countLabel: string
}) {
  const title = hasTitle(note.content) ? extractTitle(note.content) : null
  const preview = title ?? note.content.replace(/\s+/g, ' ').slice(0, 80)

  return (
    <Link
      href={`/notes/${note.id}`}
      className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted transition-colors"
    >
      <span className="text-sm font-bold text-muted-foreground w-5 flex-shrink-0 text-right">
        {rank}
      </span>
      <span className="flex-1 text-sm truncate">{preview}</span>
      <span className="text-xs text-muted-foreground flex-shrink-0">
        {count} {countLabel}
      </span>
    </Link>
  )
}

// ---------------------------------------------------------------------------
// RankedNotesCard
// ---------------------------------------------------------------------------

function RankedQuotedNotesCard() {
  const { data: notes, isLoading, isError } = useMostQuotedNotes(5)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">被引用数</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="text-sm text-muted-foreground py-4 text-center">読み込み中...</div>
        )}
        {isError && (
          <div className="text-sm text-destructive py-4 text-center">取得できませんでした</div>
        )}
        {!isLoading && !isError && notes && notes.length === 0 && (
          <div className="text-sm text-muted-foreground py-4 text-center">データがありません</div>
        )}
        {!isLoading && !isError && notes && notes.length > 0 && (
          <div className="space-y-1">
            {notes.map((note: NoteWithQuoteCount, index: number) => (
              <RankedNoteRow
                key={note.id}
                rank={index + 1}
                note={note as Note}
                count={note.quote_count}
                countLabel="件の引用"
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function RankedRepliedNotesCard() {
  const { data: notes, isLoading, isError } = useMostRepliedNotes(5)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">リプライ数</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="text-sm text-muted-foreground py-4 text-center">読み込み中...</div>
        )}
        {isError && (
          <div className="text-sm text-destructive py-4 text-center">取得できませんでした</div>
        )}
        {!isLoading && !isError && notes && notes.length === 0 && (
          <div className="text-sm text-muted-foreground py-4 text-center">データがありません</div>
        )}
        {!isLoading && !isError && notes && notes.length > 0 && (
          <div className="space-y-1">
            {notes.map((note: NoteWithReplyCount, index: number) => (
              <RankedNoteRow
                key={note.id}
                rank={index + 1}
                note={note as Note}
                count={note.reply_count}
                countLabel="件のリプライ"
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// TagRankingCard
// ---------------------------------------------------------------------------

function TagRankingCard() {
  const { data: tags, isLoading, isError } = useTagRanking(10)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">タグ</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading && (
          <div className="text-sm text-muted-foreground py-4 text-center">読み込み中...</div>
        )}
        {isError && (
          <div className="text-sm text-destructive py-4 text-center">取得できませんでした</div>
        )}
        {!isLoading && !isError && tags && tags.length === 0 && (
          <div className="text-sm text-muted-foreground py-4 text-center">データがありません</div>
        )}
        {!isLoading && !isError && tags && tags.length > 0 && (
          <div className="space-y-1">
            {tags.map((tagInfo: TagInfo, index: number) => (
              <Link
                key={tagInfo.tag}
                href={`/search?q=%23${encodeURIComponent(tagInfo.tag)}`}
                className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-muted transition-colors"
              >
                <span className="text-sm font-bold text-muted-foreground w-5 flex-shrink-0 text-right">
                  {index + 1}
                </span>
                <span className="flex-1 text-sm text-blue-600 hover:underline">
                  #{tagInfo.tag}
                </span>
                <span className="text-xs text-muted-foreground flex-shrink-0">
                  {tagInfo.frequency} 件
                </span>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ---------------------------------------------------------------------------
// RankingsSection
// ---------------------------------------------------------------------------

function RankingsSection() {
  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold mb-4">ランキング</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <RankedQuotedNotesCard />
        <RankedRepliedNotesCard />
        <TagRankingCard />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// StatisticsSections (public export)
// ---------------------------------------------------------------------------

/**
 * Statistics sections for the activity page.
 *
 * Renders:
 * - ノート: one note per time period (random, yesterday, last week, last month, last year)
 * - ランキング: top notes by quote count, reply count, and tag frequency ranking
 */
export function StatisticsSections() {
  return (
    <>
      <NotesSection />
      <RankingsSection />
    </>
  )
}
