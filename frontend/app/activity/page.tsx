'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ActivityCalendarWrapper } from '@/components/activity/ActivityCalendar'
import { useActivityData } from '@/hooks/useActivity'

/**
 * Renders the activity dashboard for authenticated users.
 *
 * Shows a full-screen loading indicator while authentication is in progress. If authentication completes with no user, navigates to `/login` and renders nothing. For authenticated users, displays the header, sidebar, summary cards (total notes and active days) and a notes creation history card that:
 * - shows a loading placeholder while activity data is loading,
 * - shows an error message when activity data fails to load,
 * - shows the activity calendar when data is available.
 *
 * @returns A React element containing the activity dashboard for authenticated users, a full-screen loading indicator while auth is loading, or `null` if no user is present after loading.
 */
export default function ActivityPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { data, isLoading, isError } = useActivityData()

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6">アクティビティ</h1>

            <div className="grid gap-4 md:grid-cols-2 mb-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    総ノート数（過去1年）
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {isLoading ? '...' : data?.totalNotes ?? 0}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    アクティブ日数
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {isLoading ? '...' : data?.activeDays ?? 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>ノート作成履歴</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading && (
                  <div className="text-center py-12 text-muted-foreground">
                    読み込み中...
                  </div>
                )}
                {isError && (
                  <div className="text-center py-12 text-destructive">
                    データの取得中にエラーが発生しました
                  </div>
                )}
                {!isLoading && !isError && data && (
                  <div className="flex justify-center">
                    <ActivityCalendarWrapper activities={data.activities} />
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