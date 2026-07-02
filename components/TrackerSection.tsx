'use client'

import { useState, useRef, useEffect } from 'react'
import { Entry } from '@/lib/types'

interface Props {
  title: string
  icon: string
  colorClass: string
  bgAccent: string
  borderClass: string
  entries: Entry[]
  onUpdate: (entries: Entry[]) => void
  trackReps?: boolean
}

function formatDuration(m: number): string {
  if (m === 0) return '0min'
  const h = Math.floor(m / 60)
  const min = m % 60
  if (h === 0) return `${min}min`
  if (min === 0) return `${h}h`
  return `${h}h${min.toString().padStart(2, '0')}`
}

export default function TrackerSection({
  title,
  icon,
  colorClass,
  bgAccent,
  borderClass,
  entries,
  onUpdate,
  trackReps = false,
}: Props) {
  const [showForm, setShowForm] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [hours, setHours] = useState(0)
  const [mins, setMins] = useState(30)
  const [reps, setReps] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (showForm) inputRef.current?.focus()
  }, [showForm])

  const totalMinutes = entries.reduce((sum, e) => sum + e.minutes, 0)
  const totalReps = entries.reduce((sum, e) => sum + (e.reps || 0), 0)

  const handleAdd = () => {
    if (!formTitle.trim()) return
    const totalMins = hours * 60 + mins
    if (totalMins <= 0 && reps <= 0) return
    const newEntry: Entry = {
      id: crypto.randomUUID(),
      title: formTitle.trim(),
      minutes: totalMins,
      ...(trackReps && reps > 0 ? { reps } : {}),
      createdAt: new Date().toISOString(),
    }
    onUpdate([...entries, newEntry])
    setFormTitle('')
    setHours(0)
    setMins(30)
    setReps(0)
    setShowForm(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdd()
    if (e.key === 'Escape') setShowForm(false)
  }

  const handleDelete = (id: string) => {
    onUpdate(entries.filter((e) => e.id !== id))
  }

  return (
    <div className={`rounded-2xl border ${borderClass} bg-gray-900 p-5 flex flex-col gap-4 min-h-[280px]`}>
      <div className="flex items-center justify-between">
        <h2 className={`text-base font-bold ${colorClass} flex items-center gap-2`}>
          <span className="text-xl">{icon}</span>
          {title}
        </h2>
        <div className="flex items-center gap-1.5">
          {trackReps && totalReps > 0 && (
            <span className={`text-sm font-semibold ${colorClass} ${bgAccent} px-2 py-0.5 rounded-full`}>
              {totalReps} reps
            </span>
          )}
          <span className={`text-sm font-semibold ${colorClass} ${bgAccent} px-2 py-0.5 rounded-full`}>
            {formatDuration(totalMinutes)}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1 flex-1">
        {entries.length === 0 && !showForm && (
          <p className="text-gray-600 text-sm italic mt-1">Aucune entrée pour ce jour.</p>
        )}
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0 group"
          >
            <span className="text-gray-200 text-sm truncate pr-2">{entry.title}</span>
            <div className="flex items-center gap-2 shrink-0">
              {!!entry.reps && (
                <span className="text-xs font-medium text-gray-400">{entry.reps} reps</span>
              )}
              <span className={`text-xs font-medium ${colorClass}`}>{formatDuration(entry.minutes)}</span>
              <button
                onClick={() => handleDelete(entry.id)}
                className="text-gray-700 hover:text-red-400 transition-colors text-xs opacity-0 group-hover:opacity-100"
                aria-label="Supprimer"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {showForm ? (
        <div className="flex flex-col gap-3 pt-3 border-t border-gray-800">
          <input
            ref={inputRef}
            type="text"
            placeholder="Description de l'activité..."
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="bg-gray-800 text-gray-100 rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-gray-600 placeholder:text-gray-600 w-full"
          />
          <div className="flex items-center gap-2">
            <label className="text-gray-500 text-xs">Durée :</label>
            <input
              type="number"
              min={0}
              max={23}
              value={hours}
              onChange={(e) => setHours(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-14 bg-gray-800 text-gray-100 rounded-lg px-2 py-1 text-sm text-center outline-none focus:ring-1 focus:ring-gray-600"
            />
            <span className="text-gray-500 text-sm">h</span>
            <input
              type="number"
              min={0}
              max={59}
              value={mins}
              onChange={(e) => setMins(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-14 bg-gray-800 text-gray-100 rounded-lg px-2 py-1 text-sm text-center outline-none focus:ring-1 focus:ring-gray-600"
            />
            <span className="text-gray-500 text-sm">min</span>
          </div>
          {trackReps && (
            <div className="flex items-center gap-2">
              <label className="text-gray-500 text-xs">Répétitions :</label>
              <input
                type="number"
                min={0}
                value={reps}
                onKeyDown={handleKeyDown}
                onChange={(e) => setReps(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-16 bg-gray-800 text-gray-100 rounded-lg px-2 py-1 text-sm text-center outline-none focus:ring-1 focus:ring-gray-600"
              />
              <span className="text-gray-500 text-xs">(optionnel)</span>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              className={`flex-1 py-1.5 rounded-lg text-sm font-semibold ${colorClass} ${bgAccent} hover:opacity-90 transition-opacity`}
            >
              Ajouter
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:text-gray-300 hover:bg-gray-800 transition-colors"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className={`text-sm font-medium ${colorClass} opacity-50 hover:opacity-100 transition-opacity flex items-center gap-1 mt-auto`}
        >
          <span className="text-base leading-none">+</span> Ajouter une entrée
        </button>
      )}
    </div>
  )
}
