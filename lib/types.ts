export type SectionKey = 'travail' | 'revisions' | 'sport'

export interface Entry {
  id: string
  title: string
  minutes: number
  reps?: number
  createdAt: string
}

export interface DayData {
  date: string
  travail: Entry[]
  revisions: Entry[]
  sport: Entry[]
}
