'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

interface SectionProps {
  title: string
  children: React.ReactNode
}

function Section({ title, children }: SectionProps) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-3 pb-2 border-b border-gray-200">{title}</h2>
      <div className="space-y-2 text-sm text-gray-700">{children}</div>
    </section>
  )
}

interface ItemProps {
  label: string
  description: string
}

function Item({ label, description }: ItemProps) {
  return (
    <div className="flex gap-3">
      <span className="font-medium text-gray-900 min-w-[120px] shrink-0">{label}</span>
      <span className="text-gray-600">{description}</span>
    </div>
  )
}

export default function HelpPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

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
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className="text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                戻る
              </Button>
              <h1 className="text-2xl font-bold">使い方</h1>
            </div>

            <Section title="ノートの作成・編集">
              <Item label="新規作成" description="画面右上の「新規作成」ボタン、またはサイドバーのボタンからノートを作成できます。" />
              <Item label="Markdownサポート" description="# 見出し、**太字**、*斜体*、- リスト、```コードブロック``` などのMarkdown記法が使えます。" />
              <Item label="タイトル付きカード" description="# タイトル で始まるノートはタイムラインでカード形式で表示されます。" />
              <Item label="タグ" description="#タグ名 の形式でタグを追加できます。タグは検索で絞り込みに使えます。" />
              <Item label="保存ショートカット" description="Ctrl + Enter（Mac: ⌘ + Enter）でノートを保存できます。" />
              <Item label="編集" description="ノートの詳細画面から「編集」ボタンで内容を変更できます。" />
            </Section>

            <Section title="返信・引用">
              <Item label="返信" description="ノートの詳細画面下部の「返信」ボタンで、そのノートへの返信ノートを作成できます。" />
              <Item label="引用" description="ノートの詳細画面下部の「引用」ボタンで、そのノートを引用したノートを作成できます。" />
              <Item label="引用・返信一覧" description="ノートの詳細画面下部に、そのノートへの返信と引用の一覧が表示されます。" />
            </Section>

            <Section title="添付ファイル">
              <Item label="ファイルボタン" description="ノート作成・編集画面のクリップアイコンから画像・PDF・音声・動画ファイルを添付できます。" />
              <Item label="ドラッグ&ドロップ" description="ファイルをノート入力エリアにドラッグ&ドロップして添付できます。" />
              <Item label="ペースト" description="クリップボードの画像を入力エリアに直接ペーストして添付できます。" />
              <Item label="対応形式" description="JPEG・PNG・GIF・WebP・PDF・MP3・WAV・OGG・MP4・WebM などのファイルに対応しています。" />
            </Section>

            <Section title="検索">
              <Item label="キーワード検索" description="ヘッダーの検索欄にキーワードを入力してEnterキーを押すと、ノートを検索できます。" />
              <Item label="タグ検索" description="#タグ名 の形式で入力すると、特定のタグを含むノートを絞り込めます。" />
              <Item label="日付検索" description="date:2024-01-01 の形式で入力すると、特定の日付のノートを検索できます。" />
              <Item label="AND/OR検索" description="複数キーワードはデフォルトでAND検索（全て含む）で行われます。" />
            </Section>

            <Section title="ゴミ箱・復元">
              <Item label="削除" description="ノート編集画面の「削除」ボタンでノートをゴミ箱に移動できます。" />
              <Item label="復元" description="設定 → ゴミ箱 からゴミ箱内のノートを確認・復元できます。" />
              <Item label="完全削除" description="ゴミ箱からノートを完全に削除することもできます。" />
            </Section>

            <Section title="インポート・エクスポート">
              <Item label="エクスポート" description="設定 → エクスポート から全ノートをMarkdownファイルとしてダウンロードできます。" />
              <Item label="インポート" description="設定 → インポート からMarkdownファイルを読み込んでノートを一括作成できます。" />
            </Section>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
