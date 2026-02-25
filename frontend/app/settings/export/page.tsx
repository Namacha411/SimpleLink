'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useExportAllNotes } from '@/hooks/useExport'

export default function ExportPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { notesCount, isFetching, exportAll, isExporting } = useExportAllNotes()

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
              <h1 className="text-2xl font-bold">エクスポート</h1>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>全ノートをエクスポート</CardTitle>
                <CardDescription>
                  すべてのノートをMarkdownファイルとしてZIPにまとめてダウンロードします
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  <p>エクスポート対象: {isFetching ? '...' : `${notesCount}件のノート`}</p>
                </div>

                <div className="bg-muted p-4 rounded-md text-sm">
                  <p className="font-medium mb-2">エクスポート形式:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>各ノートは個別のMarkdownファイル (.md)</li>
                    <li>ファイル名はタイトルまたは作成日時</li>
                    <li>メタデータ（作成日時等）をフロントマターとして含む</li>
                    <li>すべてのファイルをZIPにまとめてダウンロード</li>
                  </ul>
                </div>

                <Button
                  onClick={() => exportAll()}
                  disabled={isExporting || isFetching || notesCount === 0}
                  className="w-full"
                >
                  {isExporting ? 'エクスポート中...' : 'ZIPでダウンロード'}
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}
