import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { RichBody } from '@/components/site/RichBody'
import { SocialIcon, SocialLinks } from '@/components/site/Social'
import { getPage, getSiteSettings } from '@/lib/data'

export const revalidate = 300

// გვერდი პირველი გახსნისას აეწყობა და ქეშში ინახება
export async function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ page: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = decodeURIComponent((await params).page)
  const page = await getPage(slug)
  return page ? { title: page.title, description: page.intro || undefined, alternates: { canonical: `/${page.slug}` } } : {}
}

/** ცალკე გვერდი ადმინიდან: ჩვენ შესახებ, კონტაქტი... */
export default async function StaticPage({ params }: Props) {
  const slug = decodeURIComponent((await params).page)
  const page = await getPage(slug)
  if (!page) notFound()
  const settings = page.showContact ? await getSiteSettings() : null
  const c = settings?.contact

  return (
    <article className="article page">
      <header className="article-head">
        <h1 className="headline xxl">{page.title}</h1>
        {page.intro && <p className="dek lg">{page.intro}</p>}
      </header>
      <div className="article-col">
        {page.body && <RichBody data={page.body} />}

        {settings && (
          <section className="contact-card" aria-label="საკონტაქტო ინფორმაცია">
            <dl>
              {c?.email && (
                <div>
                  <dt>ელფოსტა</dt>
                  <dd><a href={`mailto:${c.email}`}>{c.email}</a></dd>
                </div>
              )}
              {c?.phone && (
                <div>
                  <dt>ტელეფონი</dt>
                  <dd><a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>{c.phone}</a></dd>
                </div>
              )}
              {c?.address && (
                <div>
                  <dt>მისამართი</dt>
                  <dd className="pre">{c.address}</dd>
                </div>
              )}
              {c?.hours && (
                <div>
                  <dt>სამუშაო საათები</dt>
                  <dd>{c.hours}</dd>
                </div>
              )}
            </dl>
            <SocialLinks links={settings.socials} className="social-links big" />
            {c?.email && (
              <a className="button" href={`mailto:${c.email}`}>
                <SocialIcon name="email" size={18} /> მოგვწერეთ
              </a>
            )}
          </section>
        )}
      </div>
    </article>
  )
}
