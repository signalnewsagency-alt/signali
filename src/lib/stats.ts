import type { Payload } from 'payload'

import { dayKey } from './format'

/** სტატიის სტატისტიკა: views = ყველა გახსნა, visitors = სხვადასხვა მკითხველი (ბრაუზერი) */
export type ArticleStats = { views: number; visitors: number; today: number; week: number }

const empty = (): ArticleStats => ({ views: 0, visitors: 0, today: 0, week: 0 })

/** ბოლო n დღის გასაღებები ("2026-12-06", ...) */
export const lastDays = (n: number) =>
  Array.from({ length: n }, (_, i) => dayKey(new Date(Date.now() - i * 86_400_000)))

/** ნახვების ჯამი სტატიების მიხედვით; ids არ თუ გადაეცა, ყველა სტატია */
export async function getArticleStats(payload: Payload, ids?: (number | string)[]) {
  const result = new Map<string, ArticleStats>()
  if (ids && ids.length === 0) return result
  const { docs } = await payload.find({
    collection: 'article-views',
    where: ids ? { article: { in: ids } } : undefined,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  const today = dayKey()
  const week = new Set(lastDays(7))
  for (const v of docs) {
    const id = String(typeof v.article === 'object' ? v.article.id : v.article)
    const s = result.get(id) ?? empty()
    const count = v.count || 0
    s.views += count
    s.visitors += v.visitors || 0
    if (v.day === today) s.today += count
    if (week.has(v.day)) s.week += count
    result.set(id, s)
  }
  return result
}

export const formatCount = (n: number) => new Intl.NumberFormat('ka-GE').format(n)
