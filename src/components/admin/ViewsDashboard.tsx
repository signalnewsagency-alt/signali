import type { Payload } from 'payload'
import React from 'react'

import { formatCount, getArticleStats } from '@/lib/stats'

type User = { role?: string | null } | null | undefined

/** დაფაზე: ნახვების ჯამი და ყველაზე ნანახი სტატიები (ბოლო 7 დღე) */
export async function ViewsDashboard({ payload, user }: { payload: Payload; user?: User }) {
  if (!user?.role || user.role === 'pending') return null
  const stats = await getArticleStats(payload)
  let views = 0
  let visitors = 0
  let today = 0
  let week = 0
  for (const s of stats.values()) {
    views += s.views
    visitors += s.visitors
    today += s.today
    week += s.week
  }
  const topIds = [...stats.entries()]
    .filter(([, s]) => s.week > 0)
    .sort((a, b) => b[1].week - a[1].week)
    .slice(0, 10)
    .map(([id]) => id)
  const { docs } = topIds.length
    ? await payload.find({
        collection: 'articles',
        where: { id: { in: topIds } },
        depth: 0,
        limit: 10,
        overrideAccess: true,
        select: { title: true },
      })
    : { docs: [] }
  const titles = new Map(docs.map((d) => [String(d.id), d.title]))

  return (
    <section className="signali-views">
      <h2>ნახვები</h2>
      <div className="signali-views__totals">
        <div><span>დღეს</span><strong>{formatCount(today)}</strong></div>
        <div><span>7 დღე</span><strong>{formatCount(week)}</strong></div>
        <div><span>სულ</span><strong>{formatCount(views)}</strong></div>
        <div><span>მკითხველი სულ</span><strong>{formatCount(visitors)}</strong></div>
      </div>
      <h3>ყველაზე ნანახი: ბოლო 7 დღე</h3>
      {topIds.length === 0 ? (
        <p className="signali-views__empty">ჯერ ნახვები არ არის.</p>
      ) : (
        <table>
          <thead>
            <tr><th>სტატია</th><th>7 დღე</th><th>დღეს</th><th>სულ</th><th>მკითხველი</th></tr>
          </thead>
          <tbody>
            {topIds.map((id) => {
              const s = stats.get(id)!
              return (
                <tr key={id}>
                  <td><a href={`/admin/collections/articles/${id}`}>{titles.get(id) ?? `#${id}`}</a></td>
                  <td>{formatCount(s.week)}</td>
                  <td>{formatCount(s.today)}</td>
                  <td>{formatCount(s.views)}</td>
                  <td>{formatCount(s.visitors)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
