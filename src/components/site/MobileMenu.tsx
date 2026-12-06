'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'

type LinkItem = { href: string; label: string }
type GroupItem = { label: string; children: LinkItem[] }
export type MenuItem = LinkItem | GroupItem

const isGroup = (i: MenuItem): i is GroupItem => 'children' in i

/** მობილურის მენიუ: სამი ხაზი (☰) და ჩამოსაშლელი სია; ჯგუფი („მთავარი“) დაჭერით იშლება */
export function MobileMenu({ items, footer }: { items: MenuItem[]; footer?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const pathname = usePathname()

  // სხვა გვერდზე გადასვლისას მენიუ იხურება
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // მენიუს გახსნისას ჯგუფი დაკეცილია; გაშლილია, თუ მიმდინარე გვერდი (კატეგორია) მასშია
  useEffect(() => {
    if (!open) return
    // მთავარ გვერდზე დაკეცილია; კატეგორიის გვერდზე გაშლილი, რომ მიმდინარე ჩანდეს
    const current =
      pathname === '/' ? undefined : items.find((i) => isGroup(i) && i.children.some((c) => c.href === pathname))
    setExpanded(current ? current.label : null)
  }, [open, items, pathname])

  // Esc-ით დახურვა
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const link = (i: LinkItem) => (
    <Link href={i.href} aria-current={pathname === i.href ? 'page' : undefined} onClick={() => setOpen(false)}>
      {i.label}
    </Link>
  )

  return (
    <div className="mobile-menu">
      <button
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        aria-label={open ? 'მენიუს დახურვა' : 'მენიუ'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="menu-bars" aria-hidden>
          <span />
          <span />
          <span />
        </span>
      </button>
      {open && <div className="menu-backdrop" onClick={() => setOpen(false)} aria-hidden />}
      <nav id="mobile-menu-panel" className="menu-panel" aria-label="მენიუ" hidden={!open}>
        <ul>
          {items.map((i, n) => {
            if (!isGroup(i)) return <li key={i.href}>{link(i)}</li>
            const isOpen = expanded === i.label
            const id = `menu-group-${n}`
            return (
              <li key={i.label} className="menu-group">
                <button
                  type="button"
                  className="menu-group-toggle"
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setExpanded(isOpen ? null : i.label)}
                >
                  {i.label}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <ul id={id} className="menu-sub" hidden={!isOpen}>
                  {i.children.map((c) => (
                    <li key={c.href}>{link(c)}</li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
        {footer && <div className="menu-footer">{footer}</div>}
      </nav>
    </div>
  )
}
