'use client'

import { useState } from 'react'
import { DAYS, EVENTS, MONTHS } from '../data'
import type { CalEvent } from '../types'

export default function EventsPage() {
  const today = new Date()
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1)
  const [viewYear,  setViewYear]  = useState(today.getFullYear())
  const [selected,  setSelected]  = useState<CalEvent | null>(null)

  function prev() {
    if (viewMonth === 1) { setViewMonth(12); setViewYear(y => y - 1) }
    else setViewMonth(m => m - 1)
  }
  function next() {
    if (viewMonth === 12) { setViewMonth(1); setViewYear(y => y + 1) }
    else setViewMonth(m => m + 1)
  }

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate()
  const firstDay    = new Date(viewYear, viewMonth - 1, 1).getDay()
  const cells       = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1
  )

  const monthEvents = EVENTS.filter(e => e.month === viewMonth && e.year === viewYear)

  // upcoming events (sorted, from today onward)
  const upcoming = EVENTS
    .filter(e => new Date(e.year, e.month - 1, e.date) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => new Date(a.year, a.month - 1, a.date).getTime() - new Date(b.year, b.month - 1, b.date).getTime())
    .slice(0, 3)

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="page-title mb-8">Events</h1>

      {/* calendar card */}
      <div className="card-white p-6">
        {/* month navigation */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prev} className="btn-outline" style={{ padding: '0.35rem 1rem', fontSize: '0.85rem' }}>← Prev</button>
          <h2 className="font-black text-xl text-center uppercase" style={{ color: '#3D3939', letterSpacing: '0.05em' }}>
            {MONTHS[viewMonth - 1]} {viewYear}
          </h2>
          <button onClick={next} className="btn-outline" style={{ padding: '0.35rem 1rem', fontSize: '0.85rem' }}>Next →</button>
        </div>

        {/* day headers */}
        <div className="grid grid-cols-7 mb-1">
          {DAYS.map(d => (
            <div key={d} className="text-center text-xs font-bold pb-1" style={{ color: '#888' }}>{d}</div>
          ))}
        </div>

        {/* grid */}
        <div className="grid grid-cols-7" style={{ border: '1px solid #ccc' }}>
          {cells.map((day, i) => {
            const dayEvs = day ? monthEvents.filter(e => e.date === day) : []
            const isToday = day === today.getDate() && viewMonth === today.getMonth() + 1 && viewYear === today.getFullYear()
            return (
              <div
                key={i}
                className="relative"
                style={{
                  borderRight: '1px solid #ccc',
                  borderBottom: '1px solid #ccc',
                  minHeight: '3.5rem',
                  padding: '4px',
                  background: '#fff',
                }}
              >
                {day && (
                  <>
                    <div
                      className="text-xs font-bold w-5 h-5 flex items-center justify-center"
                      style={{
                        color: isToday ? '#fff' : dayEvs.length ? '#4D7EC9' : '#3D3939',
                        background: isToday ? '#4D7EC9' : 'transparent',
                        borderRadius: isToday ? '50%' : 0,
                      }}
                    >
                      {day}
                    </div>
                    {dayEvs.length > 0 && (
                      <button
                        onClick={() => setSelected(dayEvs[0])}
                        className="block w-full mt-0.5"
                        style={{
                          background: '#4D7EC9',
                          color: '#fff',
                          borderRadius: '3px',
                          fontSize: '9px',
                          fontWeight: 700,
                          padding: '1px 3px',
                          textAlign: 'left',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {dayEvs[0].title}
                      </button>
                    )}
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* upcoming events list */}
      <div className="mt-6 flex flex-col gap-3">
        {upcoming.map(ev => (
          <button
            key={ev.id}
            onClick={() => setSelected(ev)}
            className="w-full text-left px-5 py-4 flex items-center justify-between"
            style={{ background: '#4D7EC9', borderRadius: '8px' }}
          >
            <span className="font-bold text-white text-base">{ev.title}</span>
            <span className="font-bold text-white text-sm opacity-90">{ev.time}</span>
          </button>
        ))}
      </div>

      {/* event detail overlay */}
      {selected && (
        <div
          className="fixed inset-0 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 100 }}
          onClick={() => setSelected(null)}
        >
          <div className="card-white p-8 w-full max-w-sm relative" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setSelected(null)}
              className="absolute top-4 right-5 font-bold text-base hover:opacity-50"
              style={{ color: '#3D3939' }}
            >X</button>
            <h2 className="font-black text-xl uppercase mb-4" style={{ color: '#3D3939' }}>{selected.title}</h2>
            <p className="text-sm font-semibold mb-1" style={{ color: '#555' }}>
              {MONTHS[selected.month - 1]} {selected.date}, {selected.year}
            </p>
            <p className="text-sm font-semibold" style={{ color: '#555' }}>{selected.time}</p>
          </div>
        </div>
      )}
    </main>
  )
}
