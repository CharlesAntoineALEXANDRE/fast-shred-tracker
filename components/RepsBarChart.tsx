'use client'

import { useState } from 'react'
import { DayAggregate } from '@/lib/sportStats'
import { formatDateShortFR } from '@/lib/date'

interface Props {
  days: DayAggregate[] // chronological, oldest -> newest
}

const WIDTH = 700
const HEIGHT = 220
const PAD_L = 30
const PAD_R = 8
const PAD_T = 14
const PAD_B = 26
const PLOT_W = WIDTH - PAD_L - PAD_R
const PLOT_H = HEIGHT - PAD_T - PAD_B

export default function RepsBarChart({ days }: Props) {
  const [hover, setHover] = useState<number | null>(null)

  const maxReps = Math.max(1, ...days.map((d) => d.totalReps))
  const n = days.length
  const slotW = PLOT_W / n
  const gap = Math.min(3, slotW * 0.25)
  const barW = Math.max(2, slotW - gap)

  const tickCount = 4
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => Math.round((maxReps / tickCount) * i))

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Répétitions par jour sur les ${n} derniers jours`}
      >
        {ticks.map((v, i) => {
          const y = PAD_T + PLOT_H - (v / maxReps) * PLOT_H
          return (
            <g key={i}>
              <line x1={PAD_L} x2={WIDTH - PAD_R} y1={y} y2={y} stroke="#1f2937" strokeWidth={1} />
              <text x={PAD_L - 6} y={y + 3} textAnchor="end" fontSize={9} fill="#6b7280">
                {v}
              </text>
            </g>
          )
        })}
        <line
          x1={PAD_L}
          x2={WIDTH - PAD_R}
          y1={PAD_T + PLOT_H}
          y2={PAD_T + PLOT_H}
          stroke="#374151"
          strokeWidth={1}
        />

        {days.map((d, i) => {
          const x = PAD_L + i * slotW + gap / 2
          const h = d.totalReps > 0 ? Math.max(2, (d.totalReps / maxReps) * PLOT_H) : d.trained ? 3 : 0
          const y = PAD_T + PLOT_H - h
          const isHover = hover === i
          const fill = d.totalReps > 0 ? (isHover ? '#6ee7b7' : '#34d399') : d.trained ? '#064e3b' : 'transparent'
          const showLabel = n <= 14 || i % Math.ceil(n / 10) === 0
          return (
            <g key={d.date}>
              {h > 0 && <rect x={x} y={y} width={barW} height={h} rx={2} fill={fill} />}
              <rect
                x={PAD_L + i * slotW}
                y={PAD_T}
                width={slotW}
                height={PLOT_H}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              />
              {showLabel && (
                <text x={x + barW / 2} y={HEIGHT - 8} textAnchor="middle" fontSize={9} fill="#6b7280">
                  {formatDateShortFR(d.date)}
                </text>
              )}
            </g>
          )
        })}
      </svg>

      {hover !== null && (
        <div
          className="absolute pointer-events-none bg-gray-800 border border-gray-700 text-xs rounded-lg px-2.5 py-1.5 shadow-lg -translate-x-1/2 -translate-y-full whitespace-nowrap"
          style={{
            left: `${((PAD_L + hover * slotW + slotW / 2) / WIDTH) * 100}%`,
            top: `${(PAD_T / HEIGHT) * 100}%`,
          }}
        >
          <div className="text-gray-300 font-medium">{formatDateShortFR(days[hover].date)}</div>
          <div className="text-emerald-400">{days[hover].totalReps} reps</div>
          {days[hover].totalMinutes > 0 && (
            <div className="text-gray-500">{days[hover].totalMinutes} min</div>
          )}
          {!days[hover].trained && <div className="text-gray-600 italic">Aucune session</div>}
        </div>
      )}
    </div>
  )
}
