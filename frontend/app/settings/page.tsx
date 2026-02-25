'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SettingsPage() {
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

  const settingsItems = [
    {
      href: '/settings/account',
      title: 'アカウント',
      description: 'メールアドレス・パスワードの変更、アカウントの削除',
    },
    {
      href: '/settings/export',
      title: 'エクスポート',
      description: 'ノートをMarkdownファイルとしてダウンロード',
    },
    {
      href: '/settings/import',
      title: 'インポート',
      description: 'Markdownファイルからノートを読み込み',
    },
    {
      href: '/settings/trash',
      title: 'ゴミ箱',
      description: '削除したノートの復元・完全削除',
    },
    {
      href: '/settings/api',
      title: 'API アクセス',
      description: 'AIツール連携用のアクセストークンとAPI URLを確認',
    },
  ]

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">設定</h1>

            <div className="grid gap-4">
              {settingsItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
                    <CardHeader>
                      <CardTitle className="text-lg">{item.title}</CardTitle>
                      <CardDescription>{item.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
