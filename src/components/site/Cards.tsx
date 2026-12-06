import Link from 'next/link'
import React from 'react'

import { formatDateTime, formatFeedStamp } from '@/lib/format'
import type { Article, Author, Category } from '@/payload-types'

import { Cover } from './Media'

export const categoryOf = (a: Article) => (typeof a.category === 'object' ? (a.category as Category) : undefined)
export const authorsOf = (a: Article) =>
  (a.authors || []).filter((x): x is Author => typeof x === 'object' && x !== null)

export function Kicker({ article }: { article: Article }) {
  const c = categoryOf(article)
  if (article.type === 'blog') return <Link className="kicker" href="/blogebi">ბლოგი</Link>
  return c ? <Link className="kicker" href={`/kategoria/${c.slug}`}>{c.name}</Link> : null
}

export function Byline({ article, withTime = true }: { article: Article; withTime?: boolean }) {
  const authors = authorsOf(article)
  return (
    <p className="byline">
      {authors.length > 0 && (
        <span>
          {authors.map((au, i) => (
            <React.Fragment key={au.id}>
              {i > 0 && ', '}
              <Link href={`/avtori/${au.slug}`}>{au.name}</Link>
            </React.Fragment>
          ))}
        </span>
      )}
      {withTime && article.publishedAt && (
        <time dateTime={article.publishedAt}>{formatDateTime(article.publishedAt)}</time>
      )}
    </p>
  )
}

/** მთავარი (#1) ამბავი: დიდი ფოტო */
export function LeadStory({ article }: { article: Article }) {
  return (
    <article className="lead-story">
      <Link href={`/statia/${article.slug}`} className="lead-media" aria-hidden tabIndex={-1}>
        <Cover media={article.cover} size="hero" priority sizes="(max-width: 900px) 100vw, 62vw" />
      </Link>
      <div className="lead-text">
        <Kicker article={article} />
        <h2 className="headline xl">
          <Link href={`/statia/${article.slug}`}>{article.title}</Link>
        </h2>
        {article.lead && <p className="dek">{article.lead}</p>}
        <Byline article={article} />
      </div>
    </article>
  )
}

/** გვერდითა ამბავი (#2–#5) */
export function SideStory({ article, rank }: { article: Article; rank?: number }) {
  return (
    <article className="side-story">
      <div className="side-text">
        <Kicker article={article} />
        <h3 className="headline md">
          <Link href={`/statia/${article.slug}`}>{article.title}</Link>
        </h3>
        {article.lead && <p className="dek sm">{article.lead}</p>}
      </div>
      <Link href={`/statia/${article.slug}`} className="side-media" aria-hidden tabIndex={-1}>
        <Cover media={article.cover} size="thumb" sizes="160px" />
        {rank && <span className="rank">{rank}</span>}
      </Link>
    </article>
  )
}

/** ჩვეულებრივი ბარათი ბადეში */
export function Card({ article, showDek = true }: { article: Article; showDek?: boolean }) {
  return (
    <article className="card">
      <Link href={`/statia/${article.slug}`} aria-hidden tabIndex={-1}>
        <Cover media={article.cover} size="card" sizes="(max-width: 700px) 100vw, 33vw" />
      </Link>
      <Kicker article={article} />
      <h3 className="headline sm">
        <Link href={`/statia/${article.slug}`}>{article.title}</Link>
      </h3>
      {showDek && article.lead && <p className="dek sm">{article.lead}</p>}
    </article>
  )
}

/** ქრონოლოგიური ლენტის ხაზი */
export function FeedItem({ article }: { article: Article }) {
  const c = categoryOf(article)
  return (
    <li className="feed-item">
      <time dateTime={article.publishedAt || undefined}>
        {article.publishedAt ? formatFeedStamp(article.publishedAt) : ''}
      </time>
      <div>
        {c && <span className="feed-cat">{article.type === 'blog' ? 'ბლოგი' : c.name}</span>}
        <Link href={`/statia/${article.slug}`}>{article.title}</Link>
      </div>
    </li>
  )
}

/** ჰორიზონტალური ხაზი სიისთვის (კატეგორია, ძებნა, ავტორი) */
export function ListItem({ article }: { article: Article }) {
  return (
    <article className="list-item">
      <div className="list-text">
        <Kicker article={article} />
        <h3 className="headline md">
          <Link href={`/statia/${article.slug}`}>{article.title}</Link>
        </h3>
        {article.lead && <p className="dek sm">{article.lead}</p>}
        <Byline article={article} />
      </div>
      <Link href={`/statia/${article.slug}`} className="list-media" aria-hidden tabIndex={-1}>
        <Cover media={article.cover} size="card" sizes="(max-width: 700px) 100vw, 280px" />
      </Link>
    </article>
  )
}
