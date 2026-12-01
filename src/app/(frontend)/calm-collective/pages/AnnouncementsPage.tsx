'use client'

import { useState } from 'react'
import { ANNOUNCEMENTS } from '../data'
import type { Page, User } from '../types'

export default function AnnouncementsPage({ user, setPage }: { user: User | null; setPage: (p: Page) => void }) {
  const [activeId, setActiveId] = useState<number | null>(ANNOUNCEMENTS[0].id)

  const active = ANNOUNCEMENTS.find(a => a.id === activeId)

  return (
    <main className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="page-title mb-10">Announcements</h1>

      {/* announcement modal card */}
      {active && (
        <div className="card-white p-8 relative max-w-lg mx-auto">
          {/* close */}
          <button
            onClick={() => setActiveId(null)}
            className="absolute top-4 right-5 font-bold text-base hover:opacity-50"
            style={{ color: '#3D3939' }}
          >
            X
          </button>

          <h2 className="text-2xl font-black text-center uppercase mb-4" style={{ color: '#3D3939', letterSpacing: '0.02em' }}>
            Attention!
          </h2>

          <p className="text-center text-base leading-relaxed mb-6" style={{ fontFamily: 'Playfair Display, serif', color: '#3D3939' }}>
            {active.body}
          </p>

          <div className="flex justify-center">
            <button onClick={() => setActiveId(null)} className="btn-blue" style={{ minWidth: '140px' }}>
              Okay
            </button>
          </div>
        </div>
      )}

      {/* list of announcements */}
      <div className="mt-10 flex flex-col gap-4">
        {ANNOUNCEMENTS.map(a => (
          <button
            key={a.id}
            onClick={() => setActiveId(a.id)}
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

        {!user && (
          <div className="card-white p-6 text-center mt-2">
            <p className="font-bold text-base mb-3" style={{ color: '#3D3939' }}>
              Log in to see all member announcements.
            </p>
            <button onClick={() => setPage('login')} className="btn-blue" style={{ minWidth: '120px' }}>
              Log In
            </button>
          </div>
        )}
      </div>
    </main>
  )
}
