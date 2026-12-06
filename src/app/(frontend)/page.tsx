import Link from 'next/link'
import React from 'react'

import { Card, FeedItem, LeadStory, SideStory } from '@/components/site/Cards'
import { getCategories, getTopStories, listArticles } from '@/lib/data'

// მთავარი გვერდი 5 წუთში ერთხელ ახლდება; ახალი სტატიის გამოქვეყნებისას მაშინვე
export const revalidate = 300

export default async function HomePage() {
  const [{ stories: top, manualCount }, latest, categories, blogs] = await Promise.all([
    getTopStories(5),
    listArticles({ limit: 14 }),
    getCategories(),
    listArticles({ where: { type: { equals: 'blog' } }, limit: 4 }),
  ])

  const sections = await Promise.all(
    categories.map(async (c) => ({
      category: c,
      articles: (
        await listArticles({
          where: { and: [{ category: { equals: c.id } }, { type: { equals: 'news' } }] },
          limit: 3,
        })
      ).docs,
    })),
  )

  const [lead, ...side] = top

  if (!lead) {
    return (
      <div className="wrap empty-state">
        <h1 className="headline lg">ჯერ სტატია არ გამოქვეყნებულა</h1>
        <p>შედით <Link href="/admin">რედაქციის პანელში</Link> და დაამატეთ პირველი ამბავი.</p>
      </div>
    )
  }

  return (
    <div className="wrap">
      <section className="top-grid" aria-label="მთავარი ამბები">
        <LeadStory article={lead} />
        <div className="side-col">
          <h2 className="rail-title">{manualCount > 1 ? 'მთავარი ამბები' : 'ყველაზე კითხვადი'}</h2>
          {side.map((a, i) => (
            <SideStory key={a.id} article={a} rank={i + 2} />
          ))}
        </div>
      </section>

      <div className="home-body">
        <section className="feed" aria-labelledby="feed-title">
          <h2 id="feed-title" className="section-title">
            <span className="live-dot" aria-hidden /> ბოლო ამბები
          </h2>
          <ol className="feed-list">
            {latest.docs.map((a) => (
              <FeedItem key={a.id} article={a} />
            ))}
          </ol>
          <Link href="/siakhleebi" className="more">ყველა სიახლე →</Link>
        </section>

        <div className="sections-col">
          {sections
            .filter((s) => s.articles.length > 0)
            .map(({ category, articles }) => (
              <section key={category.id} className="cat-block">
                <h2 className="section-title">
                  <Link href={`/kategoria/${category.slug}`}>{category.name} <span aria-hidden>›</span></Link>
                </h2>
                <div className="cat-grid">
                  {articles.map((a) => (
                    <Card key={a.id} article={a} showDek={false} />
                  ))}
                </div>
              </section>
            ))}
        </div>
      </div>

      {blogs.docs.length > 0 && (
        <section className="blogs-band" aria-labelledby="blogs-title">
          <h2 id="blogs-title" className="section-title">
            <Link href="/blogebi">ბლოგები <span aria-hidden>›</span></Link>
          </h2>
          <div className="blog-grid">
            {blogs.docs.map((a) => (
              <Card key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
