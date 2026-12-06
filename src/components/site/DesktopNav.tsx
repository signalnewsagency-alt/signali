'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import type { MenuItem } from './MobileMenu'

/** ლეპტოპის მენიუ: „მთავარი ▾“ (დაჭერით ჩამოიშლება კატეგორიები), „ჩვენ შესახებ“, „კონტაქტი“ */
export function DesktopNav({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState<string | null>(null)
  const pathname = usePathname()
  const ref = useRef<HTMLElement>(null)

  // სხვა გვერდზე გადასვლისას იხურება
  useEffect(() => {
    setOpen(null)
  }, [pathname])

  // გარეთ დაჭერით ან Esc-ით დახურვა
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <nav ref={ref} className="wrap sections" aria-label="მენიუ">
      <ul>
        {items.map((i, n) => {
          if (!('children' in i)) {
            return (
              <li key={i.href}>
                <Link href={i.href} aria-current={pathname === i.href ? 'page' : undefined}>
                  {i.label}
                </Link>
              </li>
            )
          }
          const isOpen = open === i.label
          const active = i.children.some((c) => c.href === pathname)
          const id = `nav-drop-${n}`
          return (
            <li key={i.label} className="nav-drop">
              <button
                type="button"
                className={`nav-drop-toggle${active ? ' is-active' : ''}`}
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : i.label)}
              >
                {i.label}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              <div id={id} className="nav-drop-panel" hidden={!isOpen}>
                <ul>
                  {i.children.map((c) => (
                    <li key={c.href}>
                      <Link
                        href={c.href}
                        aria-current={pathname === c.href ? 'page' : undefined}
                        onClick={() => setOpen(null)}
                      >
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
