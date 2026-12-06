'use client'

import React, { useState } from 'react'

const errorText = (data: unknown): string => {
  const d = data as { errors?: { message?: string; data?: { errors?: { message?: string; path?: string }[] } }[] }
  const fieldErr = d?.errors?.[0]?.data?.errors?.[0]
  if (fieldErr?.path === 'email') return 'ეს ელფოსტა უკვე დარეგისტრირებულია ან არასწორია.'
  return fieldErr?.message || d?.errors?.[0]?.message || 'რეგისტრაცია ვერ მოხერხდა. სცადეთ თავიდან.'
}

/** პაროლის ველი 👁 ღილაკით: პაროლის ჩვენება / დამალვა */
function PasswordInput({ value, onChange, autoComplete }: { value: string; onChange: (v: string) => void; autoComplete: string }) {
  const [shown, setShown] = useState(false)
  return (
    <span className="signali-auth__pw">
      <input
        type={shown ? 'text' : 'password'}
        autoComplete={autoComplete}
        required
        minLength={8}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="signali-auth__eye"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
        aria-pressed={shown}
        title={shown ? 'პაროლის დამალვა' : 'პაროლის ჩვენება'}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </span>
  )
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
        <PasswordInput autoComplete="new-password" value={password} onChange={setPassword} />
      </label>
      <label>
        გაიმეორეთ პაროლი
        <PasswordInput autoComplete="new-password" value={confirm} onChange={setConfirm} />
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
