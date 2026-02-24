'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { HelpCircle, SquarePen } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Timeline } from '@/components/timeline/Timeline'
import { Button } from '@/components/ui/button'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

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
    <div className="h-screen overflow-hidden bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-end mb-4 md:hidden">
              <Link href="/notes/new">
                <Button className="bg-blue-500 hover:bg-blue-600 text-white">
                  <SquarePen className="w-4 h-4 mr-2" />
                  新規作成
                </Button>
              </Link>
            </div>
            <Timeline />
          </div>
        </main>
      </div>

      {/* Help Button */}
      <button
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 w-12 h-12 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-lg flex items-center justify-center transition-colors z-40"
        title="ヘルプ"
        onClick={() => alert('ヘルプ機能は準備中です')}
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      <BottomNav />
    </div>
  )
}
