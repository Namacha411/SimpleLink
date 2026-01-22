'use client'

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

/**
 * Render an activity heatmap calendar using the provided activity day records with localized labels and a compact theme.
 *
 * @param activities - Array of activity day records to display in the calendar
 * @returns A JSX element rendering the activity calendar configured with the given activities, localized labels, theme, and compact sizing
 */
export function ActivityCalendarWrapper({ activities }: ActivityCalendarWrapperProps) {
  return (
    <ActivityCalendar
      data={activities}
      labels={labels}
      theme={theme}
      blockSize={10}
      blockMargin={3}
      fontSize={12}
      showWeekdayLabels
    />
  )
}