'use client'

import { useState } from 'react'
import { DayAggregate, repsLevel } from '@/lib/sportStats'
import { formatDateLongFR, isoWeekday } from '@/lib/date'

interface Props {
  days: DayAggregate[] // chronological, oldest -> newest
}

const LEVEL_CLASS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-gray-900 border border-gray-800',
  1: 'bg-emerald-950 border border-emerald-900',
  2: 'bg-emerald-800',
  3: 'bg-emerald-600',
  4: 'bg-emerald-400',
}

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

export default function SportHeatmap({ days }: Props) {
  const [hover, setHover] = useState<DayAggregate | null>(null)

  // Pad the front so the first column starts on a Monday.
  const leadingBlank = days.length > 0 ? isoWeekday(days[0].date) : 0
  const padded: (DayAggregate | null)[] = [
    ...Array(leadingBlank).fill(null),
    ...days,
  ]
  const weekCount = Math.ceil(padded.length / 7)

  const columns: (DayAggregate | null)[][] = Array.from({ length: weekCount }, (_, w) =>
    padded.slice(w * 7, w * 7 + 7)
  )

  return (
    <div className="relative">
      <div className="flex gap-[3px] overflow-x-auto pb-1">
        <div className="flex flex-col gap-[3px] mr-1 shrink-0">
          {DAY_LABELS.map((l, i) => (
            <div key={i} className="w-3 h-3 text-[9px] leading-3 text-gray-600 text-center">
              {i % 2 === 1 ? l : ''}
            </div>
          ))}
        </div>
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-col gap-[3px] shrink-0">
            {col.map((cell, ri) =>
              cell ? (
                <button
                  key={ri}
                  type="button"
                  onMouseEnter={() => setHover(cell)}
                  onMouseLeave={() => setHover((h) => (h === cell ? null : h))}
                  onFocus={() => setHover(cell)}
                  onBlur={() => setHover((h) => (h === cell ? null : h))}
                  aria-label={`${formatDateLongFR(cell.date)} — ${
                    cell.trained ? `${cell.sessionCount} séance(s), ${cell.totalReps} reps` : 'aucune séance'
                  }`}
                  className={`w-3 h-3 rounded-[2px] ${LEVEL_CLASS[repsLevel(cell)]} hover:ring-1 hover:ring-emerald-300 transition-[box-shadow]`}
                />
              ) : (
                <div key={ri} className="w-3 h-3" />
              )
            )}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1.5 mt-3 text-[10px] text-gray-600">
        <span>Moins</span>
        {[0, 1, 2, 3, 4].map((lvl) => (
          <span key={lvl} className={`w-3 h-3 rounded-[2px] ${LEVEL_CLASS[lvl as 0 | 1 | 2 | 3 | 4]}`} />
        ))}
        <span>Plus</span>
      </div>

      {hover && (
        <div className="mt-2 text-xs bg-gray-800 border border-gray-700 rounded-lg px-2.5 py-1.5 inline-block">
          <span className="text-gray-300 font-medium capitalize">{formatDateLongFR(hover.date)}</span>
          {hover.trained ? (
            <span className="text-emerald-400 ml-2">
              {hover.sessionCount} séance{hover.sessionCount > 1 ? 's' : ''}
              {hover.totalReps > 0 ? ` · ${hover.totalReps} reps` : ''}
              {hover.totalMinutes > 0 ? ` · ${hover.totalMinutes} min` : ''}
            </span>
          ) : (
            <span className="text-gray-600 italic ml-2">aucune séance</span>
          )}
        </div>
      )}
    </div>
  )
}
