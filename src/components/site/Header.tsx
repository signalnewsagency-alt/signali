import Link from 'next/link'
import React from 'react'

import { getCategories, getSiteSettings } from '@/lib/data'
import { formatLongDate } from '@/lib/format'

import { Mark } from '../Mark'
import { DesktopNav } from './DesktopNav'
import { MobileMenu, type MenuItem } from './MobileMenu'
import { SocialLinks } from './Social'
import { ThemeToggle } from './ThemeToggle'

export async function Header() {
  const [all, settings] = await Promise.all([getCategories(), getSiteSettings()])
  const categories = all.filter((c) => c.showInMenu !== false)
  // „მთავარი“ ჯგუფია: დაჭერით ჩამოიშლება კატეგორიები
  const menu: MenuItem[] = [
    {
      label: 'მთავარი',
      children: [
        { href: '/', label: 'მთავარი გვერდი' },
        ...categories.map((c) => ({ href: `/kategoria/${c.slug}`, label: c.name })),
        { href: '/blogebi', label: 'ბლოგები' },
        { href: '/siakhleebi', label: 'ყველა სიახლე' },
        { href: '/kategoriebi', label: 'ყველა კატეგორია' },
      ],
    },
    { href: '/chven-shesakheb', label: 'ჩვენ შესახებ' },
    { href: '/kontaqti', label: 'კონტაქტი' },
  ]
  return (
    <header className="masthead">
      <div className="wrap masthead-top">
        <p className="today">{formatLongDate()}</p>
        <MobileMenu items={menu} footer={<SocialLinks links={settings.socials} />} />
        <Link href="/" className="brand" aria-label="სიგნალი: მთავარი გვერდი">
          <Mark size={42} />
          <span className="brand-text">
            <span className="brand-ka">სიგნალი</span>
            <span className="brand-en">SIGNAL</span>
          </span>
        </Link>
        <div className="tools">
          <ThemeToggle />
          <form action="/dzebna" className="search" role="search">
            <label htmlFor="q" className="sr-only">
              ძებნა
            </label>
            <input id="q" name="q" type="search" placeholder="ძებნა" autoComplete="off" />
            <button type="submit" aria-label="ძებნა">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>
        </div>
      </div>
      <DesktopNav items={menu} />
    </header>
  )
}

export async function Footer() {
  const [categories, settings] = await Promise.all([getCategories(), getSiteSettings()])
  const email = settings.contact?.email
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Link href="/" className="brand footer-brand">
            <Mark size={34} color="#fff" />
            <span className="brand-text">
              <span className="brand-ka">სიგნალი</span>
              <span className="brand-en">Your Information Space</span>
            </span>
          </Link>
          <SocialLinks links={settings.socials} className="social-links footer-social" />
          {email && (
            <p className="footer-contact">
              <a href={`mailto:${email}`}>{email}</a>
            </p>
          )}
        </div>
        <ul>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/kategoria/${c.slug}`}>{c.name}</Link>
            </li>
          ))}
        </ul>
        <ul>
          <li>
            <Link href="/blogebi">ბლოგები</Link>
          </li>
          <li>
            <Link href="/siakhleebi">ყველა სიახლე</Link>
          </li>
          <li>
            <Link href="/kategoriebi">ყველა კატეგორია</Link>
          </li>
          <li>
            <Link href="/chven-shesakheb">ჩვენ შესახებ</Link>
          </li>
          <li>
            <Link href="/kontaqti">კონტაქტი</Link>
          </li>
        </ul>
      </div>
      <div className="wrap footer-bottom">
        © {new Date().getFullYear()} სიგნალი. ყველა უფლება დაცულია.
      </div>
    </footer>
  )
}
