'use client'

import { useState } from 'react'
import { isValidEmail } from '../lib/storage'

export default function ContactPage() {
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
