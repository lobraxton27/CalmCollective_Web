'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import type { PublicGalleryPhoto } from '@/lib/gallery'

// ─── Account store (localStorage) ────────────────────────────────────────────

interface StoredAccount {
  name: string
  email: string
  password: string
  status: MemberStatus
  role: AccountRole
}

type MemberStatus = 'Faculty' | 'General Body' | 'Executive Board'
type AccountRole = 'member' | 'admin'

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

const ADMIN_ACCOUNT: StoredAccount = {
  name: 'Calm Collective Admin',
  email: 'admin@calmcollective.org',
  password: 'CalmAdmin2026!',
  status: 'Executive Board',
  role: 'admin',
}

function getAccounts(): StoredAccount[] {
  try {
    const accounts = JSON.parse(localStorage.getItem('cc_accounts') || '[]') as Partial<StoredAccount>[]
    return accounts.map(account => ({
      name: account.name || '',
      email: account.email || '',
      password: account.password || '',
      status: account.status || 'General Body',
      role: 'member',
    }))
  }
  catch { return [] }
}

function saveAccount(account: StoredAccount) {
  const accounts = getAccounts()
  accounts.push(account)
  localStorage.setItem('cc_accounts', JSON.stringify(accounts))
}

function findAccount(email: string, password: string): StoredAccount | null {
  const normalizedEmail = email.trim().toLowerCase()
  if (
    normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase()
    && password === ADMIN_ACCOUNT.password
  ) return ADMIN_ACCOUNT

  return getAccounts().find(
    a => a.email.toLowerCase() === normalizedEmail && a.password === password
  ) ?? null
}

function emailExists(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase()
  return normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase()
    || getAccounts().some(a => a.email.toLowerCase() === normalizedEmail)
}

// ─── Types ────────────────────────────────────────────────────────────────────

type Page = 'welcome' | 'home' | 'about' | 'contact' | 'login' | 'signup' | 'announcements' | 'events' | 'admin'

interface User {
  name: string
  email: string
  status: MemberStatus
  role: AccountRole
}

function loadSessionUser(): User | null {
  try {
    const email = localStorage.getItem('cc_session_email')
    if (!email) return null

    const account = email.toLowerCase() === ADMIN_ACCOUNT.email.toLowerCase()
      ? ADMIN_ACCOUNT
      : getAccounts().find(item => item.email.toLowerCase() === email.toLowerCase())

    if (!account) {
      localStorage.removeItem('cc_session_email')
      return null
    }

    return {
      name: account.name,
      email: account.email,
      status: account.status,
      role: account.role,
    }
  } catch {
    return null
  }
}

interface Announcement {
  id: number
  title: string
  body: string
}

interface CalEvent {
  id: number
  date: number
  month: number
  year: number
  title: string
  time: string
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    title: 'Welcome Back, Fall 2026!',
    body: 'The Calm Collective is officially back for the fall semester. New member applications open September 15. We can\'t wait to see you at our kickoff meeting!',
  },
  {
    id: 2,
    title: 'Mindfulness 101 Workshop',
    body: 'Registration is now open for our 4-week Mindfulness 101 workshop series beginning October 1. Seats are limited — members get priority through September 20.',
  },
  {
    id: 3,
    title: 'SU Counseling Center Partnership',
    body: 'Calm Collective members now have expedited access to Southern University Counseling Center services. Present your member ID at reception for priority scheduling.',
  },
]

const EVENTS: CalEvent[] = [
  { id: 1,  date: 15, month: 9,  year: 2026, title: 'Membership Applications Open',  time: '12:00 AM' },
  { id: 2,  date: 17, month: 9,  year: 2026, title: 'Stress Management Workshop',     time: '5:30 PM'  },
  { id: 3,  date: 24, month: 9,  year: 2026, title: 'General Body Meeting',           time: '6:00 PM'  },
  { id: 4,  date: 1,  month: 10, year: 2026, title: 'Mindfulness 101 – Week 1',       time: '5:00 PM'  },
  { id: 5,  date: 8,  month: 10, year: 2026, title: 'Mindfulness 101 – Week 2',       time: '5:00 PM'  },
  { id: 6,  date: 10, month: 10, year: 2026, title: 'Mental Health Fair',             time: '10:00 AM' },
  { id: 7,  date: 15, month: 10, year: 2026, title: 'Mindfulness 101 – Week 3',       time: '5:00 PM'  },
  { id: 8,  date: 22, month: 10, year: 2026, title: 'Mindfulness 101 – Week 4',       time: '5:00 PM'  },
  { id: 9,  date: 29, month: 10, year: 2026, title: 'End-of-October Reflection',      time: '6:30 PM'  },
  { id: 10, date: 31, month: 10, year: 2026, title: 'Board Application Deadline',     time: '11:59 PM' },
]

function loadAnnouncements(): Announcement[] {
  try {
    const saved = localStorage.getItem('cc_announcements')
    return saved ? JSON.parse(saved) : ANNOUNCEMENTS
  } catch {
    return ANNOUNCEMENTS
  }
}

function loadEvents(): CalEvent[] {
  try {
    const saved = localStorage.getItem('cc_events')
    return saved ? JSON.parse(saved) : EVENTS
  } catch {
    return EVENTS
  }
}

const MONTHS = ['January','February','March','April','May','June',
                'July','August','September','October','November','December']
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

// ─── Nav ──────────────────────────────────────────────────────────────────────

function Nav({ page, setPage, user, onLogout }: {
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
          onClick={() => go(user ? 'home' : 'welcome')}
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

// ─── Welcome Page (public landing) ───────────────────────────────────────────

function WelcomePage({ setPage, galleryPhotos }: {
  setPage: (p: Page) => void
  galleryPhotos: PublicGalleryPhoto[]
}) {
  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      {/* hero */}
      <div className="grid md:grid-cols-2 gap-8 items-start mb-14">
        {/* left col */}
        <div className="flex flex-col gap-6">
          <h1 className="hero-serif">
            Interested in The<br />Calm Collective?
          </h1>
          <div className="overflow-hidden" style={{ borderRadius: '1rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=700&h=440&fit=crop&auto=format"
              alt="Serene mountain lake surrounded by green forest"
              className="h-[280px] w-full object-cover"
              width={700}
              height={440}
              priority
            />
          </div>
        </div>

        {/* right col */}
        <div className="flex flex-col gap-6">
          <div className="overflow-hidden" style={{ borderRadius: '1rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=700&h=420&fit=crop&auto=format"
              alt="College student taking a moment to reflect"
              className="h-[260px] w-full object-cover"
              width={700}
              height={420}
            />
          </div>
          <p className="text-base leading-relaxed" style={{ color: '#3D3939' }}>
            The Calm Collective is Southern University's student-led mental health organization.
            We provide peer support, professional resources, and a welcoming community for every
            student navigating the pressures of college life — regardless of major, year, or background.
            Our doors are open to all currently enrolled SU students, free of charge.
          </p>
          <div className="flex gap-3 flex-wrap">
            <button onClick={() => setPage('login')} className="btn-blue">Log In</button>
            <button onClick={() => setPage('signup')} className="btn-outline">Join Us</button>
          </div>
        </div>
      </div>

      {/* photo gallery */}
      <div>
        <h2 className="page-title mb-6" style={{ fontSize: '1.6rem' }}>Our Community</h2>
        {/* masonry-style 3-column grid */}
        <div style={{ columns: '3', columnGap: '1rem' }} className="hidden md:block">
          {galleryPhotos.map(p => (
            <div key={p.id} className="overflow-hidden mb-4 break-inside-avoid"
              style={{ borderRadius: '1rem', display: 'block' }}>
              <Image
                src={p.url}
                alt={p.alt}
                width={p.width}
                height={p.height}
                className={`w-full object-cover block hover:scale-105 transition-transform duration-500 ${p.tall ? 'h-80' : 'h-[210px]'}`}
              />
            </div>
          ))}
          {galleryPhotos.length === 0 && (
            <div className="card-white p-6 text-center font-bold">Community photos are coming soon.</div>
          )}
        </div>

        {/* mobile: 2-col simple grid */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {galleryPhotos.map(p => (
            <div key={p.id} className="overflow-hidden" style={{ borderRadius: '0.75rem' }}>
              <Image
                src={p.url}
                alt={p.alt}
                width={p.width}
                height={p.height}
                className="h-[150px] w-full object-cover"
              />
            </div>
          ))}
          {galleryPhotos.length === 0 && (
            <div className="card-white col-span-2 p-6 text-center font-bold">Community photos are coming soon.</div>
          )}
        </div>
      </div>
    </main>
  )
}

// ─── Home Dashboard ───────────────────────────────────────────────────────────

function HomePage({ user, announcements, events }: {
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

// ─── About Page ───────────────────────────────────────────────────────────────

function AboutPage() {
  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="page-title mb-10">About Us</h1>

      <div className="grid md:grid-cols-2 gap-12 items-start">
        {/* quotes */}
        <div className="flex flex-col gap-8">
          <p className="quote-serif">
            "The Calm Collective was founded in 2022 by a group of Southern University students
            who recognized a gap in accessible mental health support on campus. We believe that
            every student deserves a safe space to process, grow, and heal — and that peer
            connection is one of the most powerful tools available."
          </p>
          <p className="quote-serif">
            "Our mission is to reduce the stigma surrounding mental health in the college
            community by fostering open dialogue, skill-building workshops, and genuine human
            connection. We are students supporting students — with compassion, confidentiality,
            and care at the center of everything we do."
          </p>
        </div>

        {/* photo */}
        <div>
          <div className="overflow-hidden" style={{ borderRadius: '1.25rem' }}>
            <Image
              src="https://images.unsplash.com/photo-1573497491765-dccce02b29df?w=700&h=520&fit=crop&auto=format"
              alt="Peer support session — two people connecting in a calm setting"
              width={700}
              height={520}
              className="h-[380px] w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* footer contact bar */}
      <div className="mt-14 card-white px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-bold text-lg" style={{ fontFamily: 'Playfair Display, serif' }}>
          The Calm Collective
        </span>
        <div className="flex flex-col sm:flex-row gap-6 text-sm font-semibold" style={{ color: '#3D3939' }}>
          <span>📞 123‑456‑7890</span>
          <span>✉️ Calmcollective@email.com</span>
        </div>
      </div>
    </main>
  )
}

// ─── Contact Page ──────────────────────────────────────────────────────────────

function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [sent, setSent] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({})
  const [formError, setFormError] = useState('')

  function set(k: keyof typeof form, v: string) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(current => ({ ...current, [k]: undefined }))
    setFormError('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')

    const nextErrors: Partial<Record<keyof typeof form, string>> = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.email.trim()) nextErrors.email = 'Please enter your email address.'
    else if (!isValidEmail(form.email)) nextErrors.email = 'Please enter a valid email address.'
    if (!form.message.trim()) nextErrors.message = 'Please enter a message.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    try {
      const saved = JSON.parse(localStorage.getItem('cc_contact_messages') || '[]')
      const messages = Array.isArray(saved) ? saved : []
      messages.push({
        id: Date.now(),
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      localStorage.setItem('cc_contact_messages', JSON.stringify(messages))
      setSent(true)
    } catch {
      setFormError('Your message was not submitted because browser storage is unavailable. Please try again.')
    }
  }

  return (
    <main className="max-w-xl mx-auto px-6 py-12">
      <h1 className="page-title mb-10">Contact Us</h1>

      {sent ? (
        <div className="card-white p-8 text-center">
          <p className="text-xl font-bold mb-2" style={{ color: '#4D7EC9' }}>Message Sent!</p>
          <p className="text-base">We'll get back to you at {form.email} soon.</p>
          <button onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }) }}
            className="btn-outline mt-6">Send Another</button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <div>
            <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Name:</label>
            <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
              className={`input-pill${errors.name ? ' input-error' : ''}`}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'contact-name-error' : undefined}
              required />
            {errors.name && <p id="contact-name-error" role="alert" className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Email:</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
              className={`input-pill${errors.email ? ' input-error' : ''}`}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              required />
            {errors.email && <p id="contact-email-error" role="alert" className="field-error">{errors.email}</p>}
          </div>
          <div>
            <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Message:</label>
            <textarea value={form.message} onChange={e => set('message', e.target.value)}
              className={`textarea-rounded${errors.message ? ' input-error' : ''}`}
              rows={5}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'contact-message-error' : undefined}
              required />
            {errors.message && <p id="contact-message-error" role="alert" className="field-error">{errors.message}</p>}
          </div>
          {formError && <p role="alert" className="form-error">{formError}</p>}
          <div className="flex justify-center mt-2">
            <button type="submit" className="btn-outline">Submit</button>
          </div>
        </form>
      )}
    </main>
  )
}

// ─── Login Page ───────────────────────────────────────────────────────────────

function LoginPage({ setPage, onLogin }: { setPage: (p: Page) => void; onLogin: (u: User) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) { setError('Please fill in all fields.'); return }
    if (!isValidEmail(email)) { setError('Please enter a valid email address.'); return }
    const account = findAccount(email, password)
    if (!account) {
      setError('Incorrect email or password. Please try again.')
      return
    }
    onLogin({
      name: account.name,
      email: account.email,
      status: account.status,
      role: account.role,
    })
  }

  return (
    <main className="max-w-md mx-auto px-6 py-16">
      <h1 className="page-title mb-10">Login</h1>

      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Email:</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            className="input-pill" placeholder="johndoe@email.com" required />
        </div>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Password:</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            className="input-pill" placeholder="••••••••" required />
          <div className="text-right mt-2">
            <button type="button" className="text-sm font-semibold hover:underline" style={{ color: '#3D3939' }}>
              Forgot Password?
            </button>
          </div>
        </div>

        {error && <p role="alert" className="text-sm font-semibold text-red-700 text-center">{error}</p>}

        <div className="flex justify-center mt-2">
          <button type="submit" className="btn-outline" style={{ minWidth: '160px' }}>Log In</button>
        </div>

        <p className="text-center text-sm font-semibold mt-2" style={{ color: '#3D3939' }}>
          Don't have an account?{' '}
          <button type="button" onClick={() => setPage('signup')}
            className="font-bold underline" style={{ color: '#4D7EC9' }}>
            Sign up
          </button>
        </p>
      </form>
    </main>
  )
}

// ─── Sign Up Page ─────────────────────────────────────────────────────────────

function SignUpPage({ setPage, onLogin }: { setPage: (p: Page) => void; onLogin: (u: User) => void }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({})
  const [formError, setFormError] = useState('')

  function set(k: keyof typeof form, v: string) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(current => ({ ...current, [k]: undefined }))
    setFormError('')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')

    const nextErrors: Partial<Record<keyof typeof form, string>> = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.email.trim()) nextErrors.email = 'Please enter your email address.'
    else if (!isValidEmail(form.email)) nextErrors.email = 'Please enter a valid email address.'
    else if (emailExists(form.email)) nextErrors.email = 'An account with that email already exists. Please log in.'
    if (!form.password) nextErrors.password = 'Please create a password.'
    else if (form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.'
    if (!form.confirm) nextErrors.confirm = 'Please confirm your password.'
    else if (form.password !== form.confirm) nextErrors.confirm = 'Passwords do not match.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    const account: StoredAccount = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      status: 'General Body',
      role: 'member',
    }
    try {
      saveAccount(account)
    } catch {
      setFormError('Your account could not be created because browser storage is unavailable. Please try again.')
      return
    }
    onLogin({
      name: account.name,
      email: account.email,
      status: account.status,
      role: account.role,
    })
  }

  return (
    <main className="max-w-md mx-auto px-6 py-12">
      <h1 className="page-title mb-8">Sign Up</h1>

      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Name:</label>
          <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
            className={`input-pill${errors.name ? ' input-error' : ''}`}
            placeholder="John Doe"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
            required />
          {errors.name && <p id="signup-name-error" role="alert" className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Email:</label>
          <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
            className={`input-pill${errors.email ? ' input-error' : ''}`}
            placeholder="johndoe@email.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            required />
          {errors.email && <p id="signup-email-error" role="alert" className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Password:</label>
          <input type="password" value={form.password} onChange={e => set('password', e.target.value)}
            className={`input-pill${errors.password ? ' input-error' : ''}`}
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'signup-password-error' : undefined}
            required />
          {errors.password && <p id="signup-password-error" role="alert" className="field-error">{errors.password}</p>}
        </div>
        <div>
          <label className="block font-bold mb-2 text-base" style={{ color: '#3D3939' }}>Confirm Password:</label>
          <input type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)}
            className={`input-pill${errors.confirm ? ' input-error' : ''}`}
            placeholder="••••••••"
            aria-invalid={Boolean(errors.confirm)}
            aria-describedby={errors.confirm ? 'signup-confirm-error' : undefined}
            required />
          {errors.confirm && <p id="signup-confirm-error" role="alert" className="field-error">{errors.confirm}</p>}
        </div>

        {formError && <p role="alert" className="form-error">{formError}</p>}

        <div className="flex justify-center mt-4">
          <button type="submit" className="btn-outline" style={{ minWidth: '180px' }}>Create Account</button>
        </div>

        <p className="text-center text-sm font-semibold mt-1" style={{ color: '#3D3939' }}>
          Already a member?{' '}
          <button type="button" onClick={() => setPage('login')}
            className="font-bold underline" style={{ color: '#4D7EC9' }}>
            Log in
          </button>
        </p>
      </form>
    </main>
  )
}

// ─── Admin Page ───────────────────────────────────────────────────────────────

function AdminPage({ announcements, events, galleryPhotos, onAnnouncementsChange, onEventsChange }: {
  announcements: Announcement[]
  events: CalEvent[]
  galleryPhotos: PublicGalleryPhoto[]
  onAnnouncementsChange: (items: Announcement[]) => void
  onEventsChange: (items: CalEvent[]) => void
}) {
  const [announcementForm, setAnnouncementForm] = useState({ title: '', body: '' })
  const [eventForm, setEventForm] = useState({ title: '', date: '', time: '' })
  const [editingAnnouncement, setEditingAnnouncement] = useState<number | null>(null)
  const [editingEvent, setEditingEvent] = useState<number | null>(null)
  const [notice, setNotice] = useState('')

  function saveAnnouncement(e: React.FormEvent) {
    e.preventDefault()
    const next = editingAnnouncement === null
      ? [{ id: Date.now(), ...announcementForm }, ...announcements]
      : announcements.map(item => (
        item.id === editingAnnouncement ? { ...item, ...announcementForm } : item
      ))
    onAnnouncementsChange(next)
    setAnnouncementForm({ title: '', body: '' })
    setEditingAnnouncement(null)
    setNotice(editingAnnouncement === null ? 'Announcement published.' : 'Announcement updated.')
  }

  function editAnnouncement(item: Announcement) {
    setEditingAnnouncement(item.id)
    setAnnouncementForm({ title: item.title, body: item.body })
    setNotice('')
  }

  function deleteAnnouncement(id: number) {
    onAnnouncementsChange(announcements.filter(item => item.id !== id))
    if (editingAnnouncement === id) {
      setEditingAnnouncement(null)
      setAnnouncementForm({ title: '', body: '' })
    }
    setNotice('Announcement removed.')
  }

  function saveEvent(e: React.FormEvent) {
    e.preventDefault()
    const [year, month, date] = eventForm.date.split('-').map(Number)
    const event: CalEvent = {
      id: editingEvent ?? Date.now(),
      title: eventForm.title,
      time: eventForm.time,
      year,
      month,
      date,
    }
    const next = editingEvent === null
      ? [...events, event]
      : events.map(item => item.id === editingEvent ? event : item)
    onEventsChange(next)
    setEventForm({ title: '', date: '', time: '' })
    setEditingEvent(null)
    setNotice(editingEvent === null ? 'Event added to the calendar.' : 'Event updated.')
  }

  function editEvent(item: CalEvent) {
    setEditingEvent(item.id)
    setEventForm({
      title: item.title,
      date: `${item.year}-${String(item.month).padStart(2, '0')}-${String(item.date).padStart(2, '0')}`,
      time: item.time,
    })
    setNotice('')
  }

  function deleteEvent(id: number) {
    onEventsChange(events.filter(item => item.id !== id))
    if (editingEvent === id) {
      setEditingEvent(null)
      setEventForm({ title: '', date: '', time: '' })
    }
    setNotice('Event removed.')
  }

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="text-xs font-black uppercase mb-2" style={{ color: '#4D7EC9', letterSpacing: '0.12em' }}>
          Executive tools
        </p>
        <h1 className="hero-serif" style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)' }}>Admin workspace</h1>
        <p className="text-sm mt-2" style={{ color: '#555' }}>
          Publish member updates and keep the community calendar current.
        </p>
        {notice && (
          <p className="card-white inline-block px-4 py-2 mt-4 text-sm font-bold" style={{ color: '#4D7EC9' }}>
            {notice}
          </p>
        )}
      </div>

      <section className="card-white mb-8 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-black uppercase tracking-[0.12em] text-[#4D7EC9]">Community gallery</p>
            <h2 className="text-xl font-black uppercase">Manage photos</h2>
            <p className="mt-2 max-w-2xl text-sm text-[#666]">
              Add new photos, update image descriptions, reorder the gallery, or delete photos that should no longer appear.
            </p>
            <p className="mt-2 text-sm font-bold text-[#3D3939]">
              {galleryPhotos.length} {galleryPhotos.length === 1 ? 'photo' : 'photos'} currently shown
            </p>
          </div>
          <a
            href="/admin/collections/gallery-photos"
            className="btn-blue shrink-0 text-center"
          >
            Add or delete photos
          </a>
        </div>
        {galleryPhotos.length > 0 && (
          <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {galleryPhotos.slice(0, 6).map(photo => (
              <div key={photo.id} className="overflow-hidden rounded-xl">
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  className="h-24 w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        <section className="card-white p-6">
          <h2 className="font-black text-xl uppercase mb-1">Announcements</h2>
          <p className="text-sm mb-5" style={{ color: '#666' }}>
            {editingAnnouncement === null ? 'Create a new member announcement.' : 'Update this announcement.'}
          </p>
          <form onSubmit={saveAnnouncement} className="flex flex-col gap-4">
            <div>
              <label className="block font-bold mb-2 text-sm">Title</label>
              <input
                className="input-pill"
                value={announcementForm.title}
                onChange={e => setAnnouncementForm(form => ({ ...form, title: e.target.value }))}
                placeholder="Announcement title"
                required
              />
            </div>
            <div>
              <label className="block font-bold mb-2 text-sm">Message</label>
              <textarea
                className="textarea-rounded"
                value={announcementForm.body}
                onChange={e => setAnnouncementForm(form => ({ ...form, body: e.target.value }))}
                placeholder="Share an update with members"
                required
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn-blue">
                {editingAnnouncement === null ? 'Publish' : 'Save Changes'}
              </button>
              {editingAnnouncement !== null && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setEditingAnnouncement(null)
                    setAnnouncementForm({ title: '', body: '' })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="mt-7 flex flex-col gap-3">
            {announcements.map(item => (
              <div key={item.id} className="p-4 rounded-xl" style={{ background: '#EDF5FB' }}>
                <p className="font-black">{item.title}</p>
                <p className="text-sm mt-1 line-clamp-2" style={{ color: '#555' }}>{item.body}</p>
                <div className="flex gap-4 mt-3">
                  <button className="text-sm font-black underline" onClick={() => editAnnouncement(item)}>Edit</button>
                  <button className="text-sm font-black underline text-red-700" onClick={() => deleteAnnouncement(item.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card-white p-6">
          <h2 className="font-black text-xl uppercase mb-1">Event calendar</h2>
          <p className="text-sm mb-5" style={{ color: '#666' }}>
            {editingEvent === null ? 'Schedule a new community event.' : 'Update this calendar event.'}
          </p>
          <form onSubmit={saveEvent} className="flex flex-col gap-4">
            <div>
              <label className="block font-bold mb-2 text-sm">Event name</label>
              <input
                className="input-pill"
                value={eventForm.title}
                onChange={e => setEventForm(form => ({ ...form, title: e.target.value }))}
                placeholder="Event name"
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-2 text-sm">Date</label>
                <input
                  type="date"
                  className="input-pill"
                  value={eventForm.date}
                  onChange={e => setEventForm(form => ({ ...form, date: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="block font-bold mb-2 text-sm">Time</label>
                <input
                  className="input-pill"
                  value={eventForm.time}
                  onChange={e => setEventForm(form => ({ ...form, time: e.target.value }))}
                  placeholder="5:30 PM"
                  required
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn-blue">
                {editingEvent === null ? 'Add Event' : 'Save Changes'}
              </button>
              {editingEvent !== null && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setEditingEvent(null)
                    setEventForm({ title: '', date: '', time: '' })
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="mt-7 flex flex-col gap-3">
            {[...events]
              .sort((a, b) => new Date(a.year, a.month - 1, a.date).getTime() - new Date(b.year, b.month - 1, b.date).getTime())
              .map(item => (
                <div key={item.id} className="p-4 rounded-xl flex items-start justify-between gap-4" style={{ background: '#EDF5FB' }}>
                  <div>
                    <p className="font-black">{item.title}</p>
                    <p className="text-sm mt-1" style={{ color: '#555' }}>
                      {MONTHS[item.month - 1]} {item.date}, {item.year} · {item.time}
                    </p>
                  </div>
                  <div className="flex gap-3 shrink-0">
                    <button className="text-sm font-black underline" onClick={() => editEvent(item)}>Edit</button>
                    <button className="text-sm font-black underline text-red-700" onClick={() => deleteEvent(item.id)}>Delete</button>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </main>
  )
}

// ─── Announcements Page ───────────────────────────────────────────────────────

function AnnouncementsPage({ user, setPage }: { user: User | null; setPage: (p: Page) => void }) {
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

// ─── Events / Calendar Page ───────────────────────────────────────────────────

function EventsPage() {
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

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function CalmCollectiveApp({ galleryPhotos }: { galleryPhotos: PublicGalleryPhoto[] }) {
  const [user, setUser] = useState<User | null>(null)
  const [page, setPage] = useState<Page>('welcome')
  const [announcements, setAnnouncements] = useState<Announcement[]>(ANNOUNCEMENTS)
  const [events, setEvents] = useState<CalEvent[]>(EVENTS)

  useEffect(() => {
    const sessionUser = loadSessionUser()
    setUser(sessionUser)
    setPage(sessionUser?.role === 'admin' ? 'admin' : sessionUser ? 'home' : 'welcome')
    setAnnouncements(loadAnnouncements())
    setEvents(loadEvents())
  }, [])

  function handleLogin(u: User) {
    setUser(u)
    setPage(u.role === 'admin' ? 'admin' : 'home')
    try {
      localStorage.setItem('cc_session_email', u.email)
    } catch {
      // Login still works when browser storage is unavailable.
    }
  }
  function handleLogout() {
    setUser(null)
    setPage('welcome')
    try {
      localStorage.removeItem('cc_session_email')
    } catch {
      // The in-memory session has already been cleared.
    }
  }
  function handleAnnouncementsChange(items: Announcement[]) {
    setAnnouncements(items)
    localStorage.setItem('cc_announcements', JSON.stringify(items))
  }
  function handleEventsChange(items: CalEvent[]) {
    setEvents(items)
    localStorage.setItem('cc_events', JSON.stringify(items))
  }

  return (
    <div style={{ minHeight: '100vh', background: '#B3D4EE' }}>
      <Nav page={page} setPage={setPage} user={user} onLogout={handleLogout} />

      {page === 'welcome'              && <WelcomePage setPage={setPage} galleryPhotos={galleryPhotos} />}
      {page === 'home' && user         && <HomePage user={user} announcements={announcements} events={events} />}
      {page === 'home' && !user        && <WelcomePage setPage={setPage} galleryPhotos={galleryPhotos} />}
      {page === 'admin' && user?.role === 'admin' && (
        <AdminPage
          announcements={announcements}
          events={events}
          galleryPhotos={galleryPhotos}
          onAnnouncementsChange={handleAnnouncementsChange}
          onEventsChange={handleEventsChange}
        />
      )}
      {page === 'admin' && user?.role !== 'admin' && <WelcomePage setPage={setPage} galleryPhotos={galleryPhotos} />}
      {page === 'about'                && <AboutPage   />}
      {page === 'contact'              && <ContactPage />}
      {page === 'login'                && <LoginPage   setPage={setPage} onLogin={handleLogin} />}
      {page === 'signup'               && <SignUpPage  setPage={setPage} onLogin={handleLogin} />}
    </div>
  )
}
