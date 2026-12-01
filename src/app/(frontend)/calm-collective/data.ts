import type { Announcement, CalEvent } from './types'

export const ANNOUNCEMENTS: Announcement[] = [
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

export const EVENTS: CalEvent[] = [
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

export const MONTHS = ['January','February','March','April','May','June',
  'July','August','September','October','November','December']
export const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
