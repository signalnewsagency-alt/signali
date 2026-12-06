import type { Metadata } from 'next'
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from 'next/font/google'
import React from 'react'

import { GoogleAnalytics } from '@/components/site/GoogleAnalytics'
import { Footer, Header } from '@/components/site/Header'
import { themeInitScript } from '@/lib/theme'

import './styles.css'

const sans = Noto_Sans_Georgian({ subsets: ['georgian', 'latin'], variable: '--font-sans', display: 'swap' })
const serif = Noto_Serif_Georgian({ subsets: ['georgian', 'latin'], variable: '--font-serif', display: 'swap' })

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: { default: 'სიგნალი: შენი საინფორმაციო სივრცე', template: '%s · სიგნალი' },
  description: 'სიგნალი: ახალი ამბები საქართველოდან და მსოფლიოდან. პოლიტიკა, საზოგადოება, ეკონომიკა, კრიმინალი, კულტურა.',
  icons: { icon: '/favicon.svg' },
  openGraph: { siteName: 'სიგნალი', locale: 'ka_GE', type: 'website' },
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121212' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main" className="skip">მთავარ შინაარსზე გადასვლა</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <GoogleAnalytics />
      </body>
    </html>
  )
}
