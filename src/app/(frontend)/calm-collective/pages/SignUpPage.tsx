'use client'

import { useState } from 'react'
import { emailExists, isValidEmail, saveAccount } from '../lib/storage'
import type { Page, StoredAccount, User } from '../types'

export default function SignUpPage({ setPage, onLogin }: { setPage: (p: Page) => void; onLogin: (u: User) => void }) {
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
