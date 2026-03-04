'use client'

import { Input } from '@/components/ui/input'

interface DateRangePickerProps {
  dateStart: string
  dateEnd: string
  onDateStartChange: (value: string) => void
  onDateEndChange: (value: string) => void
}

export function DateRangePicker({
  dateStart,
  dateEnd,
  onDateStartChange,
  onDateEndChange,
}: DateRangePickerProps) {
  const handleClear = () => {
    onDateStartChange('')
    onDateEndChange('')
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <div className="flex items-center gap-2">
        <label
          htmlFor="date-start"
          className="text-sm text-muted-foreground whitespace-nowrap"
        >
          開始日
        </label>
        <Input
          id="date-start"
          type="date"
          value={dateStart}
          max={dateEnd || undefined}
          onChange={(e) => onDateStartChange(e.target.value)}
          className="w-auto"
        />
      </div>
      <div className="flex items-center gap-2">
        <label
          htmlFor="date-end"
          className="text-sm text-muted-foreground whitespace-nowrap"
        >
          終了日
        </label>
        <Input
          id="date-end"
          type="date"
          value={dateEnd}
          min={dateStart || undefined}
          onChange={(e) => onDateEndChange(e.target.value)}
          className="w-auto"
        />
      </div>
      {(dateStart || dateEnd) && (
        <button
          type="button"
          onClick={handleClear}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          日付をクリア
        </button>
      )}
    </div>
  )
}
