'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { getAllDaysData } from '@/lib/storage'
import { toDateStr } from '@/lib/date'
import {
  aggregateSportByDate,
  buildDayRange,
  currentStreak,
  longestStreak,
  disciplineRate,
  DayAggregate,
} from '@/lib/sportStats'
import SportHeatmap from '@/components/SportHeatmap'
import RepsBarChart from '@/components/RepsBarChart'

const HEATMAP_DAYS = 84 // 12 weeks
const CHART_DAYS = 30

interface Stats {
  heatmapDays: DayAggregate[]
  chartDays: DayAggregate[]
  streak: number
  best: number
  discipline30: number
  totalReps30: number
  sessions30: number
}

function computeStats(): Stats {
  const todayStr = toDateStr(new Date())
  const map = aggregateSportByDate(getAllDaysData())
  const heatmapDays = buildDayRange(map, todayStr, HEATMAP_DAYS)
  const chartDays = buildDayRange(map, todayStr, CHART_DAYS)
  return {
    heatmapDays,
    chartDays,
    streak: currentStreak(map, todayStr),
    best: longestStreak(heatmapDays),
    discipline30: disciplineRate(chartDays),
    totalReps30: chartDays.reduce((s, d) => s + d.totalReps, 0),
    sessions30: chartDays.filter((d) => d.trained).length,
  }
}

export default function SportProgressPage() {
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    setStats(computeStats())
  }, [])

  return (
    <div className="min-h-screen text-gray-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-gray-300 transition-colors mb-3"
          >
            ← Retour au registre
          </Link>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-1">
            🏋️ Progression Sport
          </h1>
          <p className="text-gray-500 text-sm">Répétitions, régularité et discipline</p>
        </header>

        {!stats ? (
          <p className="text-center text-gray-600 text-sm">Chargement…</p>
        ) : (
          <>
            {/* Stat tiles */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <StatTile label="Série en cours" value={`${stats.streak} j`} accent="text-emerald-400" />
              <StatTile label="Meilleure série (12 sem.)" value={`${stats.best} j`} accent="text-emerald-400" />
              <StatTile label="Discipline (30 j)" value={`${stats.discipline30}%`} accent="text-emerald-400" />
              <StatTile label="Reps (30 j)" value={`${stats.totalReps30}`} accent="text-emerald-400" />
            </div>

            {/* Heatmap */}
            <div className="rounded-2xl border border-emerald-900/50 bg-gray-900 p-5 mb-6">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-base font-bold text-emerald-400">Jours entraînés — 12 dernières semaines</h2>
                <span className="text-xs text-gray-500">
                  {stats.heatmapDays.filter((d) => d.trained).length} / {HEATMAP_DAYS} jours
                </span>
              </div>
              <SportHeatmap days={stats.heatmapDays} />
            </div>

            {/* Reps chart */}
            <div className="rounded-2xl border border-emerald-900/50 bg-gray-900 p-5">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="text-base font-bold text-emerald-400">Répétitions par jour — 30 derniers jours</h2>
                <span className="text-xs text-gray-500">{stats.sessions30} séances</span>
              </div>
              <RepsBarChart days={stats.chartDays} />
            </div>

            {stats.heatmapDays.every((d) => !d.trained) && (
              <p className="text-center text-gray-600 text-sm mt-6">
                Aucune séance enregistrée pour l&apos;instant. Ajoute une entrée dans la section{' '}
                <span className="text-emerald-400">🏋️ Sport</span> du registre quotidien pour commencer à suivre ta
                progression.
              </p>
            )}
          </>
        )}

        <footer className="mt-10 text-center text-xs text-gray-700">
          Données sauvegardées localement dans votre navigateur.
        </footer>
      </div>
    </div>
  )
}

function StatTile({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div className="rounded-2xl border border-gray-800 bg-gray-900 p-4 text-center">
      <div className={`text-2xl font-bold ${accent}`}>{value}</div>
      <div className="text-[11px] text-gray-500 uppercase tracking-widest mt-1">{label}</div>
    </div>
  )
}
