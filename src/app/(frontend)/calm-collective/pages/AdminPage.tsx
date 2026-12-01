'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { PublicGalleryPhoto } from '@/lib/gallery'
import { MONTHS } from '../data'
import type { Announcement, CalEvent } from '../types'

export default function AdminPage({ announcements, events, galleryPhotos, onAnnouncementsChange, onEventsChange }: {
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
