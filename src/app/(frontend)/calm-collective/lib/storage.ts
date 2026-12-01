import { ANNOUNCEMENTS, EVENTS } from '../data'
import type { Announcement, CalEvent, StoredAccount, User } from '../types'

export const ADMIN_ACCOUNT: StoredAccount = {
  name: 'Calm Collective Admin',
  email: 'admin@calmcollective.org',
  password: 'CalmAdmin2026!',
  status: 'Executive Board',
  role: 'admin',
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export function getAccounts(): StoredAccount[] {
  try {
    const accounts = JSON.parse(localStorage.getItem('cc_accounts') || '[]') as Partial<StoredAccount>[]
    return accounts.map(account => ({
      name: account.name || '',
      email: account.email || '',
      password: account.password || '',
      status: account.status || 'General Body',
      role: 'member',
    }))
  } catch {
    return []
  }
}

export function saveAccount(account: StoredAccount) {
  const accounts = getAccounts()
  accounts.push(account)
  localStorage.setItem('cc_accounts', JSON.stringify(accounts))
}

export function findAccount(email: string, password: string): StoredAccount | null {
  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase() && password === ADMIN_ACCOUNT.password) {
    return ADMIN_ACCOUNT
  }

  return getAccounts().find(
    account => account.email.toLowerCase() === normalizedEmail && account.password === password,
  ) ?? null
}

export function emailExists(email: string): boolean {
  const normalizedEmail = email.trim().toLowerCase()
  return normalizedEmail === ADMIN_ACCOUNT.email.toLowerCase()
    || getAccounts().some(account => account.email.toLowerCase() === normalizedEmail)
}

export function loadSessionUser(): User | null {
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

export function loadAnnouncements(): Announcement[] {
  try {
    const saved = localStorage.getItem('cc_announcements')
    return saved ? JSON.parse(saved) : ANNOUNCEMENTS
  } catch {
    return ANNOUNCEMENTS
  }
}

export function loadEvents(): CalEvent[] {
  try {
    const saved = localStorage.getItem('cc_events')
    return saved ? JSON.parse(saved) : EVENTS
  } catch {
    return EVENTS
  }
}
