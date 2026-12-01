'use client'

import { useState } from 'react'
import { findAccount, isValidEmail } from '../lib/storage'
import type { Page, User } from '../types'

export default function LoginPage({ setPage, onLogin }: { setPage: (p: Page) => void; onLogin: (u: User) => void }) {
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
