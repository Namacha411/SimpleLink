'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function ApiSettingsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  const [token, setToken] = useState<string | null>(null)
  const [expiresAt, setExpiresAt] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const baseUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/api`

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setToken(session?.access_token ?? null)
        setExpiresAt(session?.expires_at ?? null)
      })
    }
  }, [user])

  const handleRefresh = async () => {
    setRefreshing(true)
    const { data: { session } } = await supabase.auth.refreshSession()
    setToken(session?.access_token ?? null)
    setExpiresAt(session?.expires_at ?? null)
    setRefreshing(false)
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) return null

  const expiryDate = expiresAt ? new Date(expiresAt * 1000).toLocaleString('ja-JP') : null

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Link href="/settings" className="text-muted-foreground hover:text-foreground">
                設定
              </Link>
              <span className="text-muted-foreground">/</span>
              <h1 className="text-2xl font-bold">API アクセス</h1>
            </div>

            <div className="space-y-6">
              {/* Base URL */}
              <Card>
                <CardHeader>
                  <CardTitle>API ベース URL</CardTitle>
                  <CardDescription>
                    すべてのリクエストのベース URL です。
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-muted px-3 py-2 rounded text-sm break-all font-mono">
                      {baseUrl}
                    </code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(baseUrl)}
                    >
                      コピー
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Access Token */}
              <Card>
                <CardHeader>
                  <CardTitle>アクセストークン</CardTitle>
                  <CardDescription>
                    <code className="text-xs">Authorization: Bearer &lt;token&gt;</code> ヘッダーで使用します。
                    {expiryDate && (
                      <span className="block mt-1 text-xs">有効期限: {expiryDate}</span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {token ? (
                    <>
                      <div className="bg-muted px-3 py-2 rounded text-xs font-mono break-all max-h-24 overflow-y-auto">
                        {token}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCopy(token)}
                        >
                          {copied ? 'コピーしました' : 'トークンをコピー'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRefresh}
                          disabled={refreshing}
                        >
                          {refreshing ? '更新中...' : 'トークンを更新'}
                        </Button>
                      </div>
                    </>
                  ) : (
                    <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
                      {refreshing ? '取得中...' : 'トークンを取得'}
                    </Button>
                  )}
                </CardContent>
              </Card>

              {/* Usage example */}
              <Card>
                <CardHeader>
                  <CardTitle>使用例</CardTitle>
                  <CardDescription>curl によるリクエスト例</CardDescription>
                </CardHeader>
                <CardContent>
                  <pre className="bg-muted p-3 rounded text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
{`# ノート一覧
curl "${baseUrl}/notes" \\
  -H "Authorization: Bearer <token>"

# ノート作成
curl -X POST "${baseUrl}/notes" \\
  -H "Authorization: Bearer <token>" \\
  -H "Content-Type: application/json" \\
  -d '{"content":"# タイトル\\n本文 #タグ"}'

# 検索
curl "${baseUrl}/search?q=キーワード" \\
  -H "Authorization: Bearer <token>"`}
                  </pre>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  )
}
