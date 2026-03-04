'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ActivityCalendarWrapper } from '@/components/activity/ActivityCalendar'
import { StatisticsSections } from '@/components/activity/StatisticsSections'
import { useActivityData } from '@/hooks/useActivity'

/**
 * Activity page component
 * @returns JSX element displaying user's note creation history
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
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6 overflow-x-hidden overflow-y-auto">
          <div className="max-w-2xl md:max-w-4xl mx-auto">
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
                  <ActivityCalendarWrapper activities={data.activities} />
                )}
              </CardContent>
            </Card>

            <div className="mt-6">
              <StatisticsSections />
            </div>
          </div>
        </main>
      </div>

      <BottomNav />
    </div>
  )
}
