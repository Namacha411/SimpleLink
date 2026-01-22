'use client'

import { useRef, useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import type { ActivityDay } from '@/hooks/useActivity'

const ActivityCalendar = dynamic(
  () => import('react-activity-calendar').then((mod) => mod.ActivityCalendar),
  { ssr: false }
)

interface ActivityCalendarWrapperProps {
  activities: ActivityDay[]
}

const labels = {
  months: [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ],
  weekdays: ['日', '月', '火', '水', '木', '金', '土'],
  totalCount: '{{count}}件のノート (過去1年)',
  legend: {
    less: '少',
    more: '多',
  },
}

const theme = {
  light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'],
  dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
}

const WEEKS_IN_YEAR = 53
const MIN_BLOCK_SIZE = 5
const MAX_BLOCK_SIZE = 12

function calculateCalendarSize(containerWidth: number) {
  // blockMarginは固定で2
  const blockMargin = 2

  // 利用可能な幅からblockSizeを計算
  // カレンダー幅 ≈ (blockSize + blockMargin) * 53
  // blockSize = (containerWidth / 53) - blockMargin
  const calculatedSize = Math.floor(containerWidth / WEEKS_IN_YEAR) - blockMargin

  // 最小・最大値でクランプ
  const blockSize = Math.max(MIN_BLOCK_SIZE, Math.min(MAX_BLOCK_SIZE, calculatedSize))

  return { blockSize, blockMargin }
}

export function ActivityCalendarWrapper({ activities }: ActivityCalendarWrapperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [calendarSize, setCalendarSize] = useState({ blockSize: 7, blockMargin: 2 })

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const width = containerRef.current.offsetWidth
        setCalendarSize(calculateCalendarSize(width))
      }
    }

    // 初期サイズ設定
    updateSize()

    const el = containerRef.current
    if (!el) return

    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="w-full">
      <ActivityCalendar
        data={activities}
        labels={labels}
        theme={theme}
        blockSize={calendarSize.blockSize}
        blockMargin={calendarSize.blockMargin}
        fontSize={12}
        hideMonthLabels={calendarSize.blockSize < 8}
        hideColorLegend={false}
      />
    </div>
  )
}
