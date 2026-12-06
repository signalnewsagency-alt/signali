import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { authorsOf, Byline, Card, categoryOf, Kicker } from '@/components/site/Cards'
import { asMedia, Cover } from '@/components/site/Media'
import { RichBody, VideoEmbed } from '@/components/site/RichBody'
import { ShareButtons } from '@/components/site/ShareButtons'
import { ViewTracker } from '@/components/site/ViewTracker'
import { getArticle, listArticles } from '@/lib/data'
import type { Tag } from '@/payload-types'

export const revalidate = 300

// სტატია პირველი გახსნისას აეწყობა და ქეშში ინახება (ISR)
export async function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string }> }

async function load(slug: string) {
  // „გადახედვა“ ადმინიდან ჩართავს draftMode-ს (იხ. /next/preview), მაშინ დრაფტი ჩანს
  const { isEnabled } = await draftMode()
  return getArticle(decodeURIComponent(slug), isEnabled)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const a = await getArticle(decodeURIComponent(slug))
  if (!a) return {}
  const img = asMedia(a.seo?.image) || asMedia(a.cover)
  return {
    title: a.seo?.title || a.title,
    description: a.seo?.description || a.lead || undefined,
    alternates: { canonical: `/statia/${a.slug}` },
    openGraph: {
      type: 'article',
      title: a.seo?.title || a.title,
      description: a.seo?.description || a.lead || undefined,
      publishedTime: a.publishedAt || undefined,
      images: img?.url ? [{ url: img.sizes?.hero?.url || img.url, alt: img.alt }] : undefined,
    },
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params
  const article = await load(slug)
  if (!article) notFound()

  const cover = asMedia(article.cover)
  const category = categoryOf(article)
  const tags = (article.tags || []).filter((t): t is Tag => typeof t === 'object' && t !== null)
  const gallery = (article.gallery || []).map(asMedia).filter(Boolean)
  const videoFile = asMedia(article.video?.file)
  const sources = (article.sources || []).filter((s) => s.title)
  const siteUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const shareUrl = `${siteUrl}/statia/${article.slug}`

  const related = category
    ? (await listArticles({ where: { and: [{ category: { equals: category.id } }, { id: { not_equals: article.id } }] }, limit: 3 })).docs
    : []

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': article.type === 'blog' ? 'BlogPosting' : 'NewsArticle',
    headline: article.title,
    description: article.lead || undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    image: cover?.url ? [cover.url] : undefined,
    author: authorsOf(article).map((a) => ({ '@type': 'Person', name: a.name })),
    publisher: { '@type': 'Organization', name: 'სიგნალი' },
  }

  return (
    <article className="article">
      {article._status !== 'published' && <div className="preview-bar">გადახედვა: სტატია ჯერ არ არის გამოქვეყნებული · <a href="/next/exit-preview">გასვლა</a></div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ViewTracker id={article.id} />

      <header className="article-head">
        <Kicker article={article} />
        <h1 className="headline xxl">{article.title}</h1>
        {article.lead && <p className="dek lg">{article.lead}</p>}
        <Byline article={article} />
        <ShareButtons url={shareUrl} title={article.title} />
      </header>

      {cover && (
        <figure className="article-cover">
          <Cover media={cover} size="hero" priority sizes="(max-width: 800px) 100vw, 720px" />
          {(cover.caption || cover.credit) && (
            <figcaption>
              {cover.caption} {cover.credit && <span className="credit">{cover.credit}</span>}
            </figcaption>
          )}
        </figure>
      )}

      <div className="article-col">
        {article.video?.url && <VideoEmbed url={article.video.url} />}
        {videoFile?.url && (
          <figure className="embed">
            <video src={videoFile.url} controls preload="metadata" className="embed-video" />
            {videoFile.caption && <figcaption>{videoFile.caption}</figcaption>}
          </figure>
        )}

        <RichBody data={article.body} />

        {gallery.length > 0 && (
          <section className="gallery" aria-label="ფოტო გალერეა">
            {gallery.map((m) => (
              <figure key={m!.id}>
                <Cover media={m} size="card" sizes="(max-width: 700px) 100vw, 360px" />
                {m!.caption && <figcaption>{m!.caption}</figcaption>}
              </figure>
            ))}
          </section>
        )}

        {sources.length > 0 && (
          <section className="sources" aria-labelledby="sources-title">
            <h2 id="sources-title">წყაროები</h2>
            <ol>
              {sources.map((s) => (
                <li key={s.id || s.title}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.title}</a>
                  ) : (
                    s.title
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}

        {tags.length > 0 && (
          <ul className="tags" aria-label="ჰეშთეგები">
            {tags.map((t) => (
              <li key={t.id}><Link href={`/tag/${t.slug}`}>#{t.name}</Link></li>
            ))}
          </ul>
        )}
      </div>

      {related.length > 0 && (
        <section className="wrap related">
          <h2 className="section-title">მეტი: {category?.name}</h2>
          <div className="cat-grid">
            {related.map((a) => <Card key={a.id} article={a} />)}
          </div>
        </section>
      )}
    </article>
  )
}
