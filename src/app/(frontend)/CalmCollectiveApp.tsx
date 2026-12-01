'use client'

import { useEffect, useState } from 'react'
import type { PublicGalleryPhoto } from '@/lib/gallery'
import Nav from './calm-collective/components/Nav'
import { ANNOUNCEMENTS, EVENTS } from './calm-collective/data'
import { loadAnnouncements, loadEvents, loadSessionUser } from './calm-collective/lib/storage'
import AboutPage from './calm-collective/pages/AboutPage'
import AdminPage from './calm-collective/pages/AdminPage'
import AnnouncementsPage from './calm-collective/pages/AnnouncementsPage'
import ContactPage from './calm-collective/pages/ContactPage'
import EventsPage from './calm-collective/pages/EventsPage'
import HomePage from './calm-collective/pages/HomePage'
import LoginPage from './calm-collective/pages/LoginPage'
import SignUpPage from './calm-collective/pages/SignUpPage'
import WelcomePage from './calm-collective/pages/WelcomePage'
import type { Announcement, CalEvent, Page, User } from './calm-collective/types'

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

  function handleLogin(nextUser: User) {
    setUser(nextUser)
    setPage(nextUser.role === 'admin' ? 'admin' : 'home')
    try {
      localStorage.setItem('cc_session_email', nextUser.email)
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

      {page === 'welcome' && <WelcomePage setPage={setPage} galleryPhotos={galleryPhotos} />}
      {page === 'home' && user && <HomePage user={user} announcements={announcements} events={events} />}
      {page === 'home' && !user && <WelcomePage setPage={setPage} galleryPhotos={galleryPhotos} />}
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
      {page === 'about' && <AboutPage />}
      {page === 'contact' && <ContactPage />}
      {page === 'login' && <LoginPage setPage={setPage} onLogin={handleLogin} />}
      {page === 'signup' && <SignUpPage setPage={setPage} onLogin={handleLogin} />}
      {page === 'announcements' && <AnnouncementsPage user={user} setPage={setPage} />}
      {page === 'events' && <EventsPage />}
    </div>
  )
}
