export type MemberStatus = 'Faculty' | 'General Body' | 'Executive Board'
export type AccountRole = 'member' | 'admin'

export interface StoredAccount {
  name: string
  email: string
  password: string
  status: MemberStatus
  role: AccountRole
}

export type Page = 'welcome' | 'home' | 'about' | 'contact' | 'login' | 'signup' | 'announcements' | 'events' | 'admin'

export interface User {
  name: string
  email: string
  status: MemberStatus
  role: AccountRole
}

export interface Announcement {
  id: number
  title: string
  body: string
}

export interface CalEvent {
  id: number
  date: number
  month: number
  year: number
  title: string
  time: string
}
