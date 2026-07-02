'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { getDayData, saveDayData } from '@/lib/storage'
import { DayData, Entry, SectionKey } from '@/lib/types'
import TrackerSection from '@/components/TrackerSection'

const SECTIONS: {
  key: SectionKey
  title: string
  icon: string
  colorClass: string
  bgAccent: string
  borderClass: string
}[] = [
  {
    key: 'travail',
    title: 'Travail',
    icon: '💼',
    colorClass: 'text-blue-400',
    bgAccent: 'bg-blue-950',
    borderClass: 'border-blue-900/50',
  },
  {
    key: 'revisions',
    title: 'Révisions',
    icon: '📚',
    colorClass: 'text-violet-400',
    bgAccent: 'bg-violet-950',
    borderClass: 'border-violet-900/50',
  },
  {
    key: 'sport',
    title: 'Sport',
    icon: '🏋️',
    colorClass: 'text-emerald-400',
    bgAccent: 'bg-emerald-950',
    borderClass: 'border-emerald-900/50',
  },
]

function toDateStr(date: Date): string {
  return date.toISOString().split('T')[0]
}

function formatDateFR(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00')
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function formatDuration(m: number): string {
  if (m === 0) return '—'
  const h = Math.floor(m / 60)
  const min = m % 60
  if (h === 0) return `${min}min`
  if (min === 0) return `${h}h`
  return `${h}h${min.toString().padStart(2, '0')}`
}

export default function Home() {
  const todayStr = toDateStr(new Date())
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [dayData, setDayData] = useState<DayData>({
    date: todayStr,
    travail: [],
    revisions: [],
    sport: [],
  })

  useEffect(() => {
    setDayData(getDayData(selectedDate))
  }, [selectedDate])

  const updateSection = (key: SectionKey, entries: Entry[]) => {
    const updated = { ...dayData, [key]: entries }
    setDayData(updated)
    saveDayData(updated)
  }

  const shiftDate = (delta: number) => {
    const d = new Date(selectedDate + 'T12:00:00')
    d.setDate(d.getDate() + delta)
    setSelectedDate(toDateStr(d))
  }

  const sectionTotal = (key: SectionKey) =>
    dayData[key].reduce((s, e) => s + e.minutes, 0)

  const grandTotal = SECTIONS.reduce((s, sec) => s + sectionTotal(sec.key), 0)

  const isToday = selectedDate === todayStr

  return (
    <div className="min-h-screen text-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
            ⚡ Fast Shred Tracker
          </h1>
          <p className="text-gray-500 text-sm">Registre quotidien</p>
          <Link
            href="/sport"
            className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-emerald-400 bg-emerald-950 border border-emerald-900/50 px-3 py-1.5 rounded-full hover:opacity-90 transition-opacity"
          >
            📊 Progression Sport
          </Link>
        </header>

        {/* Date navigation */}
        <div className="flex items-center justify-center gap-3 mb-6">
          <button
            onClick={() => shiftDate(-1)}
            className="text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-800 text-lg"
            aria-label="Jour précédent"
          >
            ←
          </button>
          <div className="text-center min-w-[260px]">
            <div className="text-lg font-semibold capitalize">
              {formatDateFR(selectedDate)}
            </div>
            {!isToday && (
              <button
                onClick={() => setSelectedDate(todayStr)}
                className="text-xs text-gray-500 hover:text-gray-300 underline underline-offset-2 transition-colors mt-0.5"
              >
                Revenir à aujourd&apos;hui
              </button>
            )}
          </div>
          <button
            onClick={() => shiftDate(1)}
            disabled={isToday}
            className="text-gray-400 hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-gray-800 text-lg disabled:opacity-25 disabled:cursor-not-allowed"
            aria-label="Jour suivant"
          >
            →
          </button>
        </div>

        {/* Summary bar */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 mb-6">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-white">{formatDuration(grandTotal)}</div>
              <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">Total</div>
            </div>
            <div className="w-px h-10 bg-gray-800 hidden md:block" />
            {SECTIONS.map((sec) => (
              <div key={sec.key} className="text-center">
                <div className={`text-2xl font-bold ${sec.colorClass}`}>
                  {formatDuration(sectionTotal(sec.key))}
                </div>
                <div className="text-xs text-gray-500 uppercase tracking-widest mt-1">
                  {sec.icon} {sec.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sections */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SECTIONS.map((sec) => (
            <TrackerSection
              key={sec.key}
              title={sec.title}
              icon={sec.icon}
              colorClass={sec.colorClass}
              bgAccent={sec.bgAccent}
              borderClass={sec.borderClass}
              entries={dayData[sec.key]}
              onUpdate={(entries) => updateSection(sec.key, entries)}
              trackReps={sec.key === 'sport'}
            />
          ))}
        </div>

        <footer className="mt-10 text-center text-xs text-gray-700">
          Données sauvegardées localement dans votre navigateur.
        </footer>
      </div>
    </div>
  )
}
