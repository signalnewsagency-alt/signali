'use client'

import React, { useState } from 'react'

const errorText = (data: unknown): string => {
  const d = data as { errors?: { message?: string; data?: { errors?: { message?: string; path?: string }[] } }[] }
  const fieldErr = d?.errors?.[0]?.data?.errors?.[0]
  if (fieldErr?.path === 'email') return 'ეს ელფოსტა უკვე დარეგისტრირებულია ან არასწორია.'
  return fieldErr?.message || d?.errors?.[0]?.message || 'რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.'
}

export function RegisterForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს.')
    if (password !== confirm) return setError('პაროლები არ ემთხვევა.')
    setBusy(true)
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        setError(errorText(await res.json().catch(() => null)))
        return
      }
      // ანგარიში შეიქმნა: ავტომატურად შესვლა
      const login = await fetch('/api/users/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      window.location.href = login.ok ? '/admin' : '/admin/login'
    } catch {
      setError('კავშირის შეცდომა. სცადეთ თავიდან.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="signali-auth__form" onSubmit={submit} noValidate>
      <label>
        ელფოსტა
        <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        პაროლი
        <input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label>
        გაიმეორეთ პაროლი
        <input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </label>
      {error && (
        <p className="signali-auth__error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={busy}>
        {busy ? 'იქმნება…' : 'რეგისტრაცია'}
      </button>
      <p className="signali-auth__switch">
        უკვე გაქვთ ანგარიში? <a href="/admin/login">შესვლა</a>
      </p>
    </form>
  )
}
