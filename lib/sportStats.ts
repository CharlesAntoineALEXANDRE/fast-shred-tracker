import { DayData } from './types'
import { addDays } from './date'

export interface DayAggregate {
  date: string
  sessionCount: number
  totalReps: number
  totalMinutes: number
  trained: boolean
}

function emptyAggregate(date: string): DayAggregate {
  return { date, sessionCount: 0, totalReps: 0, totalMinutes: 0, trained: false }
}

export function aggregateSportByDate(allDays: DayData[]): Map<string, DayAggregate> {
  const map = new Map<string, DayAggregate>()
  for (const day of allDays) {
    if (day.sport.length === 0) continue
    map.set(day.date, {
      date: day.date,
      sessionCount: day.sport.length,
      totalReps: day.sport.reduce((s, e) => s + (e.reps || 0), 0),
      totalMinutes: day.sport.reduce((s, e) => s + e.minutes, 0),
      trained: true,
    })
  }
  return map
}

// Chronological (oldest -> newest) list of `n` days ending at `endDate`, filling gaps with empty days.
export function buildDayRange(map: Map<string, DayAggregate>, endDate: string, n: number): DayAggregate[] {
  const start = addDays(endDate, -(n - 1))
  const days: DayAggregate[] = []
  let cursor = start
  for (let i = 0; i < n; i++) {
    days.push(map.get(cursor) ?? emptyAggregate(cursor))
    cursor = addDays(cursor, 1)
  }
  return days
}

export function currentStreak(map: Map<string, DayAggregate>, todayStr: string): number {
  let cursor = todayStr
  if (!map.get(cursor)?.trained) {
    cursor = addDays(cursor, -1)
  }
  let streak = 0
  while (map.get(cursor)?.trained) {
    streak++
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function longestStreak(days: DayAggregate[]): number {
  let longest = 0
  let running = 0
  for (const d of days) {
    if (d.trained) {
      running++
      longest = Math.max(longest, running)
    } else {
      running = 0
    }
  }
  return longest
}

export function disciplineRate(days: DayAggregate[]): number {
  if (days.length === 0) return 0
  const trainedCount = days.filter((d) => d.trained).length
  return Math.round((trainedCount / days.length) * 100)
}

export function repsLevel(agg: DayAggregate): 0 | 1 | 2 | 3 | 4 {
  if (!agg.trained) return 0
  if (agg.totalReps <= 0) return 1
  if (agg.totalReps < 20) return 2
  if (agg.totalReps < 50) return 3
  return 4
}
