'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useImportNotes } from '@/hooks/useImport'

export default function ImportPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const { preview, previewFiles, clearPreview, importNotesAsync, isImporting, importResult } = useImportNotes()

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

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    await previewFiles(Array.from(files))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    await handleFileSelect(e.dataTransfer.files)
  }

  const handleImport = async () => {
    if (preview.length === 0) return
    await importNotesAsync(preview)
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Link href="/settings" className="text-muted-foreground hover:text-foreground">
                設定
              </Link>
              <span className="text-muted-foreground">/</span>
              <h1 className="text-2xl font-bold">インポート</h1>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Markdownファイルをインポート</CardTitle>
                <CardDescription>
                  .md または .txt ファイルをドラッグ&ドロップ、またはファイルを選択
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    isDragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'
                  }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".md,.txt"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFileSelect(e.target.files)}
                  />
                  <p className="text-muted-foreground mb-4">
                    ファイルをここにドラッグ&ドロップ
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    ファイルを選択
                  </Button>
                </div>

                {preview.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">
                        プレビュー: {preview.length}件のノート
                      </p>
                      <Button variant="ghost" size="sm" onClick={clearPreview}>
                        クリア
                      </Button>
                    </div>

                    <div className="max-h-64 overflow-y-auto space-y-2">
                      {preview.map((note, index) => (
                        <div
                          key={index}
                          className="bg-muted p-3 rounded-md text-sm"
                        >
                          <p className="line-clamp-2">{note.content}</p>
                        </div>
                      ))}
                    </div>

                    <Button
                      onClick={handleImport}
                      disabled={isImporting}
                      className="w-full"
                    >
                      {isImporting ? 'インポート中...' : `${preview.length}件をインポート`}
                    </Button>
                  </div>
                )}

                {importResult && (
                  <div className="bg-green-50 dark:bg-green-950 p-4 rounded-md text-sm">
                    <p className="font-medium text-green-800 dark:text-green-200">
                      インポート完了
                    </p>
                    <p className="text-green-700 dark:text-green-300">
                      成功: {importResult.success}件 / 失敗: {importResult.failed}件
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
