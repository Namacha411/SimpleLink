'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FileText, BarChart3, Search, Settings, SquarePen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'すべて', icon: FileText },
    { href: '/activity', label: '統計', icon: BarChart3 },
    { href: '/search', label: '検索', icon: Search },
  ]

  return (
    <aside className="w-64 border-r border-border bg-sidebar hidden md:flex md:flex-col h-[calc(100vh-3.5rem)]">
      <div className="p-4">
        <div className="mb-6">
          <h1 className="text-xl font-bold">SimpleLink</h1>
          <p className="text-sm text-muted-foreground">個人用ナレッジベース</p>
        </div>

        <Link href="/notes/new">
          <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">
            <SquarePen className="w-4 h-4 mr-2" />
            新規作成
          </Button>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={cn(
                  'w-full justify-start gap-3 font-normal',
                  pathname === item.href && 'bg-blue-50 text-blue-600 hover:bg-blue-50 hover:text-blue-600'
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Button>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <Link href="/settings">
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-start gap-3 font-normal',
              pathname === '/settings' && 'bg-blue-50 text-blue-600 hover:bg-blue-50 hover:text-blue-600'
            )}
          >
            <Settings className="w-5 h-5" />
            設定
          </Button>
        </Link>
      </div>
    </aside>
  )
}
