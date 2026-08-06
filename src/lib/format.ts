/* Date and count formatting. Every string here appears verbatim in the design —
   "22 Aug – 12 Sep", "Day 9 of 22", "IN 2H 40M", "7 nights". */

/** Parses the store's naive ISO strings as local time (date-only included). */
export function parse(iso: string): Date {
  const [date, time] = iso.split('T')
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = (time ?? '00:00').split(':').map(Number)
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0)
}

export const startOfDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate())

/** Local YYYY-MM-DD — the key day-grouping uses. */
export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`

const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', opts).format(d)

// Spelled out rather than taken from Intl, which renders September as "Sept".
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** "22 Aug" */
export const dayMonth = (d: Date): string => `${d.getDate()} ${MONTHS[d.getMonth()]}`

/** "Sat 22 Aug" */
export const weekdayDayMonth = (d: Date): string => `${DAYS[d.getDay()]} ${dayMonth(d)}`

/** "Fri" */
export const weekday = (d: Date): string => DAYS[d.getDay()]

/** "14:30" */
export const time = (d: Date): string =>
  fmt(d, { hour: '2-digit', minute: '2-digit', hour12: false })

/** "22 Aug – 12 Sep" */
export const dateRange = (a: Date, b: Date): string => `${dayMonth(a)} – ${dayMonth(b)}`

/** Whole days from a to b, ignoring the time of day. */
export const daysBetween = (a: Date, b: Date): number =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86_400_000)

/** "2h 40m", "45m", "3 days" — the countdown voice used by NEXT UP. */
export function until(from: Date, to: Date): string {
  const mins = Math.max(0, Math.round((to.getTime() - from.getTime()) / 60_000))
  if (mins < 60) return `${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) {
    const rest = mins % 60
    return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`
  }
  const days = Math.round(hours / 24)
  return days === 1 ? '1 day' : `${days} days`
}

/** "Wed 2 Sep · 14:30", or just the day when the item has no time on it. */
export function dueLabel(iso: string): string {
  const d = parse(iso)
  const hasTime = iso.includes('T') && !iso.endsWith('T00:00')
  return hasTime ? `${weekdayDayMonth(d)} · ${time(d)}` : weekdayDayMonth(d)
}

export const nights = (checkIn: Date, checkOut: Date): number =>
  Math.max(1, daysBetween(checkIn, checkOut))

export const plural = (n: number, one: string, many = `${one}s`): string =>
  `${n} ${n === 1 ? one : many}`
