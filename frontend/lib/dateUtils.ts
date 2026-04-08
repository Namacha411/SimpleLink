/**
 * Returns the ISO timestamp for the start of a local calendar day.
 *
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns ISO string (midnight local time) or undefined if dateStr is invalid
 */
export function toLocalDayStart(dateStr: string): string | undefined {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return undefined
  const [year, month, day] = parts
  const date = new Date(year, month - 1, day, 0, 0, 0, 0)
  if (isNaN(date.getTime())) return undefined
  return date.toISOString()
}

/**
 * Returns the ISO timestamp for the end of a local calendar day.
 *
 * @param dateStr - Date string in YYYY-MM-DD format
 * @returns ISO string (23:59:59.999 local time) or undefined if dateStr is invalid
 */
export function toLocalDayEnd(dateStr: string): string | undefined {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(isNaN)) return undefined
  const [year, month, day] = parts
  const date = new Date(year, month - 1, day, 23, 59, 59, 999)
  if (isNaN(date.getTime())) return undefined
  return date.toISOString()
}
