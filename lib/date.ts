export function toDateStr(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function addDays(dateStr: string, delta: number): string {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + delta)
  return toDateStr(d)
}

export function formatDateShortFR(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
}

export function formatDateLongFR(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Monday=0 ... Sunday=6
export function isoWeekday(dateStr: string): number {
  const jsDay = new Date(dateStr + 'T12:00:00').getDay() // Sunday=0 ... Saturday=6
  return (jsDay + 6) % 7
}
