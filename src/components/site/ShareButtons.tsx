'use client'

import React, { useState } from 'react'

import { SocialIcon } from './Social'

/** სტატიის გაზიარება: Facebook, X, Telegram, ბმულის კოპირება */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  const links = [
    { key: 'facebook' as const, label: 'Facebook-ზე გაზიარება', href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { key: 'x' as const, label: 'X-ზე გაზიარება', href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { key: 'telegram' as const, label: 'Telegram-ში გაზიარება', href: `https://t.me/share/url?url=${u}&text=${t}` },
  ]

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('დააკოპირეთ ბმული:', url)
    }
  }

  return (
    <div className="share" aria-label="გაზიარება">
      <span className="share-label">გაზიარება</span>
      <ul className="social-links">
        {links.map((l) => (
          <li key={l.key}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label}>
              <SocialIcon name={l.key} />
            </a>
          </li>
        ))}
        <li>
          <button type="button" onClick={copy} aria-label="ბმულის კოპირება" title="ბმულის კოპირება">
            <SocialIcon name="link" />
          </button>
        </li>
      </ul>
      <span className="share-copied" role="status">
        {copied ? 'ბმული დაკოპირდა' : ''}
      </span>
    </div>
  )
}
