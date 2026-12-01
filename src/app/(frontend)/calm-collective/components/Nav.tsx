'use client'

import { useState } from 'react'
import type { Page, User } from '../types'

export default function Nav({ page, setPage, user, onLogout }: {
  page: Page; setPage: (p: Page) => void
  user: User | null; onLogout: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  function go(p: Page) { setPage(p); setMenuOpen(false) }

  return (
    <header className="bg-white" style={{ borderBottom: '1px solid #ddd' }}>
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
        {/* wordmark */}
        <button
          onClick={() => go('welcome')}
          aria-label="Go to The Calm Collective welcome page"
          className="text-left font-black leading-tight text-lg"
          style={{ fontFamily: 'Nunito, sans-serif', color: '#1a1a1a' }}
        >
          The Calm<br />Collective
        </button>

        {/* desktop links */}
        <nav className="hidden md:flex items-center gap-8">
          {[
            ...(user ? [{ label: 'Home', id: 'home' as Page }] : []),
            { label: 'About',   id: 'about'   as Page },
            { label: 'Contact', id: 'contact' as Page },
          ].map(l => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="font-bold text-base transition-opacity hover:opacity-60"
              style={{
                color: '#1a1a1a',
                textDecoration: page === l.id ? 'underline' : 'none',
                textUnderlineOffset: '4px',
              }}
            >
              {l.label}
            </button>
          ))}

          {user ? (
            <div className="flex items-center gap-3 ml-2">
              {user.role === 'admin' && (
                <button
                  onClick={() => go('admin')}
                  className="font-bold text-base transition-opacity hover:opacity-60"
                  style={{
                    color: '#1a1a1a',
                    textDecoration: page === 'admin' ? 'underline' : 'none',
                    textUnderlineOffset: '4px',
                  }}
                >
                  Admin
                </button>
              )}
              <span className="font-semibold text-sm" style={{ color: '#4D7EC9' }}>
                Hi, {user.name.split(' ')[0]}
              </span>
              <button onClick={onLogout} className="btn-outline" style={{ padding: '0.4rem 1.2rem', fontSize: '0.875rem' }}>
                Log Out
              </button>
            </div>
          ) : (
            <button onClick={() => go('login')} className="font-bold text-base hover:opacity-60" style={{ color: '#1a1a1a' }}>
              Login/SignUp
            </button>
          )}
        </nav>

        {/* mobile hamburger */}
        <button
          className="md:hidden font-bold text-sm"
          onClick={() => setMenuOpen(o => !o)}
          style={{ color: '#1a1a1a' }}
        >
          {menuOpen ? 'CLOSE' : 'MENU'}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white" style={{ borderTop: '1px solid #eee' }}>
          {([
            ...(user ? ['home' as Page] : []),
            ...(user?.role === 'admin' ? ['admin' as Page] : []),
            'about',
            'contact',
          ] as Page[]).map(p => (
            <button
              key={p}
              onClick={() => go(p)}
              className="block w-full text-left px-6 py-3 font-bold capitalize hover:bg-gray-50"
              style={{ color: '#1a1a1a', borderBottom: '1px solid #eee' }}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
          {user ? (
            <button onClick={() => { onLogout(); setMenuOpen(false) }}
              className="block w-full text-left px-6 py-3 font-bold hover:bg-gray-50" style={{ color: '#4D7EC9' }}>
              Log Out
            </button>
          ) : (
            <button onClick={() => go('login')}
              className="block w-full text-left px-6 py-3 font-bold hover:bg-gray-50" style={{ color: '#1a1a1a' }}>
              Login / Sign Up
            </button>
          )}
        </div>
      )}
    </header>
  )
}
