'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useDeletedNotes, useRestoreNote, usePermanentDelete, usePermanentDeleteAll } from '@/hooks/useTrash'
import { extractTitle, getPreview } from '@/lib/markdown'

export default function TrashPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { data: deletedNotes, isLoading } = useDeletedNotes()
  const restoreNote = useRestoreNote()
  const permanentDelete = usePermanentDelete()
  const permanentDeleteAll = usePermanentDeleteAll()

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false)
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null)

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

  const handleRestore = async (id: string) => {
    await restoreNote.mutateAsync(id)
  }

  const handlePermanentDelete = async () => {
    if (!noteToDelete) return
    await permanentDelete.mutateAsync(noteToDelete)
    setDeleteDialogOpen(false)
    setNoteToDelete(null)
  }

  const handleDeleteAll = async () => {
    await permanentDeleteAll.mutateAsync()
    setDeleteAllDialogOpen(false)
  }

  const openDeleteDialog = (id: string) => {
    setNoteToDelete(id)
    setDeleteDialogOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Link href="/settings" className="text-muted-foreground hover:text-foreground">
                設定
              </Link>
              <span className="text-muted-foreground">/</span>
              <h1 className="text-2xl font-bold">ゴミ箱</h1>
            </div>

            {deletedNotes && deletedNotes.length > 0 && (
              <div className="flex justify-end mb-4">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setDeleteAllDialogOpen(true)}
                >
                  すべて完全に削除
                </Button>
              </div>
            )}

            {isLoading && (
              <div className="text-center py-12 text-muted-foreground">
                読み込み中...
              </div>
            )}

            {!isLoading && (!deletedNotes || deletedNotes.length === 0) && (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  ゴミ箱は空です
                </CardContent>
              </Card>
            )}

            {deletedNotes && deletedNotes.length > 0 && (
              <div className="space-y-2">
                {deletedNotes.map((note) => {
                  const title = extractTitle(note.content)
                  const preview = getPreview(note.content)
                  const deletedAt = note.deleted_at
                    ? new Date(note.deleted_at).toLocaleDateString('ja-JP')
                    : ''

                  return (
                    <Card key={note.id}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">
                          {title || 'メモ'}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          削除日: {deletedAt}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                          {preview}
                        </p>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRestore(note.id)}
                            disabled={restoreNote.isPending}
                          >
                            復元
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openDeleteDialog(note.id)}
                          >
                            完全に削除
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>完全に削除しますか？</DialogTitle>
            <DialogDescription>
              この操作は取り消せません。ノートは完全に削除されます。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              variant="destructive"
              onClick={handlePermanentDelete}
              disabled={permanentDelete.isPending}
            >
              {permanentDelete.isPending ? '削除中...' : '削除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>すべて完全に削除しますか？</DialogTitle>
            <DialogDescription>
              この操作は取り消せません。ゴミ箱内のすべてのノートが完全に削除されます。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAllDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteAll}
              disabled={permanentDeleteAll.isPending}
            >
              {permanentDeleteAll.isPending ? '削除中...' : 'すべて削除'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
