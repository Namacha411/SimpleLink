'use client'

import Link from 'next/link'
import {
  FileText,
  Tag,
  Search,
  Paperclip,
  Twitter,
  Network,
  Bot,
  StickyNote,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

const features = [
  {
    icon: FileText,
    title: 'Markdown対応',
    description: 'リッチなMarkdownエディタで、見出し・コードブロック・リストなど多彩な書式に対応。',
  },
  {
    icon: Tag,
    title: 'タグ管理',
    description: '#ハッシュタグでノートを整理。よく使うタグはすぐに呼び出せます。',
  },
  {
    icon: Search,
    title: '全文検索',
    description: '本文・タグを横断した高度な検索で、必要な情報を素早く見つけられます。',
  },
  {
    icon: Paperclip,
    title: 'ファイル添付',
    description: '画像やファイルをノートに添付。コンテキストごとに素材をまとめて管理できます。',
  },
]

const useCases = [
  {
    icon: Twitter,
    title: 'X（Twitter）ライクな短文メモ',
    description:
      'ふと思いついたアイデアや気づきを、短い投稿感覚でどんどん記録。タイムラインで時系列に振り返れます。',
  },
  {
    icon: Network,
    title: 'Zettelkasten式ナレッジベース',
    description:
      'ノート同士を引用・参照でつなぎ、アイデアのネットワークを構築。知識が有機的に育っていきます。',
  },
  {
    icon: Bot,
    title: 'LLM出力のMarkdown管理',
    description:
      'ChatGPTやClaudeの回答をそのままMarkdownで保存・整理。後から検索・再利用が簡単です。',
  },
  {
    icon: StickyNote,
    title: 'シンプルメモアプリ',
    description:
      'ToDoリスト、議事録、レシピ、読書メモ——日常の「書いておきたいこと」を一か所にまとめます。',
  },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ヘッダー */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-lg font-bold">SimpleLink</span>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                ログイン
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white">
                新規登録
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ヒーロー */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
          あなたの知識を
          <br className="md:hidden" />
          つなげる
          <br />
          シンプルな
          <span className="text-blue-500">ナレッジベース</span>
        </h1>
        <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-2xl mx-auto">
          SimpleLink は個人用のノート管理ツールです。Markdownで書いて、タグで整理して、全文検索で素早く取り出す——思考の流れをそのまま記録できます。
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/signup">
            <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white w-48">
              無料で始める
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="w-48">
              ログイン
            </Button>
          </Link>
        </div>
      </section>

      {/* 特徴 */}
      <section className="bg-muted/40 py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-10">
            シンプルだから、続けられる
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((f) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className="bg-card border border-border rounded-xl p-6 flex flex-col gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-500" />
                  </div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 使用例 */}
      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-2">
            あなたの使い方で
          </h2>
          <p className="text-center text-muted-foreground mb-10">
            SimpleLinkはあらゆる「書きたい」シーンに対応します
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {useCases.map((uc) => {
              const Icon = uc.icon
              return (
                <div
                  key={uc.title}
                  className="bg-card border border-border rounded-xl p-6 flex gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{uc.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {uc.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-muted/40 py-16 text-center">
        <div className="max-w-xl mx-auto px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">今すぐ始めよう</h2>
          <p className="text-muted-foreground mb-8">
            無料でアカウントを作成して、あなただけのナレッジベースを構築しましょう。
          </p>
          <Link href="/signup">
            <Button size="lg" className="bg-blue-500 hover:bg-blue-600 text-white w-52">
              無料で新規登録
            </Button>
          </Link>
        </div>
      </section>

      {/* フッター */}
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} SimpleLink
      </footer>
    </div>
  )
}
