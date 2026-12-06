import type { Metadata } from 'next'
import Link from 'next/link'
import React from 'react'

import { Byline } from '@/components/site/Cards'
import { Cover } from '@/components/site/Media'
import { getCategories, listArticles } from '@/lib/data'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'ყველა კატეგორია',
  description: 'სიგნალის სიახლეები კატეგორიების მიხედვით.',
  alternates: { canonical: '/kategoriebi' },
}

/** ყველა კატეგორია: თითოეულის ბოლო სიახლეები და ბმული მის ცალკე გვერდზე */
export default async function CategoriesPage() {
  const categories = await getCategories()
  const blocks = await Promise.all(
    categories.map(async (c) => ({
      category: c,
      res: await listArticles({ where: { category: { equals: c.id } }, limit: 4 }),
    })),
  )

  return (
    <div className="wrap list-page">
      <header className="list-head">
        <p className="eyebrow">სიახლეები</p>
        <h1 className="headline xxl">ყველა კატეგორია</h1>
        <nav aria-label="კატეგორიები" className="chip-nav">
          {categories.map((c) => (
            <a key={c.id} href={`#${c.slug}`}>{c.name}</a>
          ))}
        </nav>
      </header>

      {blocks.map(({ category, res }) => (
        <section key={category.id} id={category.slug || undefined} className="cat-section">
          <h2 className="section-title">
            <Link href={`/kategoria/${category.slug}`}>{category.name} <span aria-hidden>›</span></Link>
            <span className="count">{res.totalDocs} სტატია</span>
          </h2>
          {category.description && <p className="dek sm">{category.description}</p>}
          {res.docs.length === 0 ? (
            <p className="empty">ამ კატეგორიაში სტატიები ჯერ არ არის.</p>
          ) : (
            <div className="cat-row">
              {res.docs.map((a) => (
                <article key={a.id} className="card">
                  <Link href={`/statia/${a.slug}`} tabIndex={-1} aria-hidden>
                    <Cover media={a.cover} size="card" sizes="(max-width: 640px) 110px, 25vw" />
                  </Link>
                  <h3 className="headline sm">
                    <Link href={`/statia/${a.slug}`}>{a.title}</Link>
                  </h3>
                  <Byline article={a} />
                </article>
              ))}
            </div>
          )}
          {res.totalDocs > res.docs.length && (
            <Link className="more" href={`/kategoria/${category.slug}`}>
              ყველა: {category.name} →
            </Link>
          )}
        </section>
      ))}
    </div>
  )
}
