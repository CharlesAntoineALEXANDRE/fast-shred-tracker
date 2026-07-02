import { DayData } from './types'

const KEY_PREFIX = 'fst-'

function emptyDay(date: string): DayData {
  return { date, travail: [], revisions: [], sport: [] }
}

export function getDayData(date: string): DayData {
  if (typeof window === 'undefined') return emptyDay(date)
  try {
    const raw = localStorage.getItem(KEY_PREFIX + date)
    return raw ? (JSON.parse(raw) as DayData) : emptyDay(date)
  } catch {
    return emptyDay(date)
  }
}

export function saveDayData(data: DayData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(KEY_PREFIX + data.date, JSON.stringify(data))
}

export function getRecentDates(n: number): string[] {
  const dates: string[] = []
  const d = new Date()
  for (let i = 0; i < n; i++) {
    dates.push(d.toISOString().split('T')[0])
    d.setDate(d.getDate() - 1)
  }
  return dates
}

export function getAllDaysData(): DayData[] {
  if (typeof window === 'undefined') return []
  const days: DayData[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (!key || !key.startsWith(KEY_PREFIX)) continue
    try {
      const raw = localStorage.getItem(key)
      if (raw) days.push(JSON.parse(raw) as DayData)
    } catch {
      // skip malformed entries
    }
  }
  return days.sort((a, b) => a.date.localeCompare(b.date))
}
