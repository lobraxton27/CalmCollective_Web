'use client'

import { useState } from 'react'
import { DAYS, MONTHS } from '../data'
import type { Announcement, CalEvent, User } from '../types'

export default function HomePage({ user, announcements, events }: {
  user: User
  announcements: Announcement[]
  events: CalEvent[]
}) {
  const today = new Date()
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1)
  const [viewYear,  setViewYear]  = useState(today.getFullYear())
  const [selectedEvent, setSelectedEvent] = useState<CalEvent | null>(null)
  const [activeAnnouncement, setActiveAnnouncement] = useState<Announcement | null>(null)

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
  const monthEvents = events.filter(e => e.month === viewMonth && e.year === viewYear)
  const upcoming = events
    .filter(e => new Date(e.year, e.month - 1, e.date) >= new Date(today.getFullYear(), today.getMonth(), today.getDate()))
    .sort((a, b) => new Date(a.year, a.month - 1, a.date).getTime() - new Date(b.year, b.month - 1, b.date).getTime())
    .slice(0, 3)

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      {/* welcome banner */}
      <div className="mb-8">
        <h1 className="hero-serif" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.6rem)' }}>
          Welcome back, {user.name.split(' ')[0]}.
        </h1>
        <p className="text-sm mt-1" style={{ color: '#666' }}>Here's what's happening with The Calm Collective.</p>
        <p className="text-xs font-bold uppercase mt-2" style={{ color: '#4D7EC9', letterSpacing: '0.05em' }}>
          {user.status}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">

        {/* ── Announcements panel ── */}
        <section>
          <h2 className="page-title mb-5" style={{ textAlign: 'left', fontSize: '1.5rem' }}>Announcements</h2>
          <div className="flex flex-col gap-4">
            {announcements.map(a => (
              <button
                key={a.id}
                onClick={() => setActiveAnnouncement(a)}
                className="card-white p-5 text-left hover:shadow-lg transition-shadow w-full"
              >
                <p className="font-black text-base uppercase" style={{ color: '#3D3939', letterSpacing: '0.02em' }}>
                  {a.title}
                </p>
                <p className="text-sm mt-1 line-clamp-2" style={{ color: '#555', fontFamily: 'Playfair Display, serif' }}>
                  {a.body}
                </p>
              </button>
            ))}
            {announcements.length === 0 && (
              <div className="card-white p-5 text-sm font-semibold">No announcements have been posted yet.</div>
            )}
          </div>
        </section>

        {/* ── Events / Calendar panel ── */}
        <section>
          <h2 className="page-title mb-5" style={{ textAlign: 'left', fontSize: '1.5rem' }}>Events</h2>

          {/* calendar */}
          <div className="card-white p-5 mb-4">
            <div className="flex items-center justify-between mb-3">
              <button onClick={prev} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>←</button>
              <span className="font-black text-base uppercase" style={{ color: '#3D3939', letterSpacing: '0.05em' }}>
                {MONTHS[viewMonth - 1]} {viewYear}
              </span>
              <button onClick={next} className="btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>→</button>
            </div>

            <div className="grid grid-cols-7 mb-1">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-bold pb-1" style={{ color: '#888' }}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7" style={{ border: '1px solid #ccc' }}>
              {cells.map((day, i) => {
                const dayEvs = day ? monthEvents.filter(e => e.date === day) : []
                const isToday = day === today.getDate() && viewMonth === today.getMonth() + 1 && viewYear === today.getFullYear()
                return (
                  <div key={i} style={{ borderRight: '1px solid #ccc', borderBottom: '1px solid #ccc', minHeight: '3rem', padding: '3px', background: '#fff' }}>
                    {day && (
                      <>
                        <div className="text-xs font-bold w-5 h-5 flex items-center justify-center"
                          style={{ color: isToday ? '#fff' : dayEvs.length ? '#4D7EC9' : '#3D3939', background: isToday ? '#4D7EC9' : 'transparent', borderRadius: isToday ? '50%' : 0 }}>
                          {day}
                        </div>
                        {dayEvs.length > 0 && (
                          <button onClick={() => setSelectedEvent(dayEvs[0])}
                            className="block w-full mt-0.5"
                            style={{ background: '#4D7EC9', color: '#fff', borderRadius: '3px', fontSize: '8px', fontWeight: 700, padding: '1px 3px', textAlign: 'left', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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

          {/* upcoming events */}
          <div className="flex flex-col gap-3">
            {upcoming.map(ev => (
              <button key={ev.id} onClick={() => setSelectedEvent(ev)}
                className="w-full text-left px-5 py-4 flex items-center justify-between"
                style={{ background: '#4D7EC9', borderRadius: '8px' }}>
                <span className="font-bold text-white text-sm">{ev.title}</span>
                <span className="font-bold text-white text-xs opacity-90">{ev.time}</span>
              </button>
            ))}
            {upcoming.length === 0 && (
              <div className="card-white p-5 text-sm font-semibold">No upcoming events are scheduled.</div>
            )}
          </div>
        </section>
      </div>

      {/* Announcement detail modal */}
      {activeAnnouncement && (
        <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 100 }}
          onClick={() => setActiveAnnouncement(null)}>
          <div className="card-white p-8 w-full max-w-lg relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setActiveAnnouncement(null)}
              className="absolute top-4 right-5 font-bold text-base hover:opacity-50" style={{ color: '#3D3939' }}>X</button>
            <h2 className="text-2xl font-black text-center uppercase mb-4" style={{ color: '#3D3939', letterSpacing: '0.02em' }}>
              Attention!
            </h2>
            <p className="font-black text-base uppercase text-center mb-3" style={{ color: '#3D3939' }}>
              {activeAnnouncement.title}
            </p>
            <p className="text-center text-base leading-relaxed mb-6" style={{ fontFamily: 'Playfair Display, serif', color: '#3D3939' }}>
              {activeAnnouncement.body}
            </p>
            <div className="flex justify-center">
              <button onClick={() => setActiveAnnouncement(null)} className="btn-blue" style={{ minWidth: '140px' }}>Okay</button>
            </div>
          </div>
        </div>
      )}

      {/* Event detail modal */}
      {selectedEvent && (
        <div className="fixed inset-0 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 100 }}
          onClick={() => setSelectedEvent(null)}>
          <div className="card-white p-8 w-full max-w-sm relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-5 font-bold text-base hover:opacity-50" style={{ color: '#3D3939' }}>X</button>
            <h2 className="font-black text-xl uppercase mb-4" style={{ color: '#3D3939' }}>{selectedEvent.title}</h2>
            <p className="text-sm font-semibold mb-1" style={{ color: '#555' }}>
              {MONTHS[selectedEvent.month - 1]} {selectedEvent.date}, {selectedEvent.year}
            </p>
            <p className="text-sm font-semibold" style={{ color: '#555' }}>{selectedEvent.time}</p>
          </div>
        </div>
      )}
    </main>
  )
}
