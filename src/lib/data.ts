import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import config from '@/payload.config'
import type { Article, Author, Category, Tag } from '@/payload-types'

import { cached } from './cache'
import { dayKey } from './format'

export const getClient = cache(async () => getPayload({ config: await config }))

/** მხოლოდ გამოქვეყნებული და დრო უკვე დამდგარი სტატიები */
export const livePublished = (): Where => ({
  and: [{ _status: { equals: 'published' } }, { publishedAt: { less_than_equal: new Date().toISOString() } }],
})

type ListOpts = { where?: Where; limit?: number; page?: number; sort?: string }

async function queryArticles({ where, limit = 12, page = 1, sort = '-publishedAt' }: ListOpts = {}) {
  const payload = await getClient()
  return payload.find({
    collection: 'articles',
    where: where ? { and: [livePublished(), where] } : livePublished(),
    limit,
    page,
    sort,
    depth: 1,
    overrideAccess: false,
  })
}

/** სტატიების სია (ქეშიდან) */
export const listArticles = cached('listArticles', queryArticles)

export const getCategories = cache(
  cached('getCategories', async (): Promise<Category[]> => {
    const payload = await getClient()
    const { docs } = await payload.find({ collection: 'categories', sort: 'order', limit: 50, depth: 0 })
    return docs
  }),
)

const findBySlug = cached('getBySlug', async (collection: 'categories' | 'tags' | 'authors', slug: string) => {
  const payload = await getClient()
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0] ?? null
})

type BySlug = { categories: Category; tags: Tag; authors: Author }

export async function getBySlug<T extends keyof BySlug>(collection: T, slug: string) {
  return ((await findBySlug(collection, slug)) ?? undefined) as BySlug[T] | undefined
}

const findPublishedArticle = cached('getArticle', async (slug: string) => {
  return ((await findArticle(slug, false)) ?? null) as Article | null
})

/** გამოქვეყნებული სტატია ქეშიდან; დრაფტი (ადმინის „გადახედვა“) ყოველთვის ბაზიდან */
export async function getArticle(slug: string, draft = false) {
  if (draft) return findArticle(slug, true)
  return (await findPublishedArticle(slug)) ?? undefined
}

async function findArticle(slug: string, draft: boolean) {
  const payload = await getClient()
  const { docs } = await payload.find({
    collection: 'articles',
    where: draft ? { slug: { equals: slug } } : { and: [livePublished(), { slug: { equals: slug } }] },
    draft,
    limit: 1,
    depth: 2,
    overrideAccess: draft,
  })
  return docs[0] as Article | undefined
}

/**
 * ტოპ-5: ჯერ რედაქციის მიერ ხელით არჩეული (ადმინი → მთავარი გვერდი), არჩეული რიგით;
 * ხელით არჩეული თუ არ არის, დიდ ფანჯარაში ბოლო გამოქვეყნებული ნიუსია (ან ყველაზე ნანახი, პარამეტრით);
 * გვერდითა ადგილები ივსება არჩეული პერიოდის ყველაზე ნანახი ნიუსებით, ნახვები თუ არ კმარა, უახლესით.
 */
export const getTopStories = cached('getTopStories', topStories)

async function topStories(n = 5): Promise<{ stories: Article[]; manualCount: number }> {
  const payload = await getClient()
  const settings = await payload.findGlobal({ slug: 'homepage', depth: 0 })

  const picked: Article[] = []
  const seen = new Set<string>()
  const add = (a?: Article) => {
    if (a && !seen.has(String(a.id)) && picked.length < n) {
      picked.push(a)
      seen.add(String(a.id))
    }
  }

  // 1. ხელით არჩეული
  const manualIds = (settings.topStories || []).map((t) => String(typeof t === 'object' ? t.id : t))
  if (manualIds.length) {
    const res = await listArticles({ where: { id: { in: manualIds } }, limit: n })
    const byId = new Map(res.docs.map((a) => [String(a.id), a]))
    manualIds.forEach((id) => add(byId.get(id)))
  }
  const manualCount = picked.length

  // 2. დიდი ფანჯარა: ხელით არჩეული თუ არ არის, ბოლო გამოქვეყნებული ნიუსი
  const latestNews = await listArticles({ where: { type: { equals: 'news' } }, limit: n * 2 })
  if (picked.length === 0 && (settings.leadMode || 'latest') === 'latest') add(latestNews.docs[0])

  // 3. გვერდითა ადგილები: ყველაზე ნანახი
  if (picked.length < n) {
    const windowDays = Number(settings.viewsWindow || 2)
    const now = Date.now()
    const days = Array.from({ length: windowDays }, (_, i) => dayKey(new Date(now - i * 24 * 3600 * 1000)))
    const views = await payload.find({
      collection: 'article-views',
      where: { day: { in: days } },
      depth: 0,
      pagination: false,
    })
    const totals = new Map<string, number>()
    for (const v of views.docs) {
      const id = String(typeof v.article === 'object' ? v.article.id : v.article)
      totals.set(id, (totals.get(id) || 0) + (v.count || 0))
    }
    const rankedIds = [...totals.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id)
    if (rankedIds.length) {
      const ranked = await listArticles({
        where: { and: [{ id: { in: rankedIds.slice(0, 30) } }, { type: { equals: 'news' } }] },
        limit: 30,
      })
      const byId = new Map(ranked.docs.map((a) => [String(a.id), a]))
      rankedIds.forEach((id) => add(byId.get(id)))
    }
  }

  // 4. ნახვები თუ არ კმარა: უახლესი
  if (picked.length < n) latestNews.docs.forEach(add)
  return { stories: picked, manualCount }
}

export async function searchArticles(q: string, page = 1) {
  const term = q.trim()
  if (!term) return null
  // ძებნა ქეშში არ ინახება: ყოველი სიტყვა ცალკე ასლი იქნებოდა
  return queryArticles({
    where: {
      or: [{ title: { like: term } }, { lead: { like: term } }, { 'tags.name': { like: term } }],
    },
    limit: 20,
    page,
  })
}

/** საიტის პარამეტრები: სოციალური ქსელები, კონტაქტი */
export const getSiteSettings = cache(
  cached('getSiteSettings', async () => {
    const payload = await getClient()
    return payload.findGlobal({ slug: 'site-settings', depth: 0 })
  }),
)

/** ცალკე გვერდი (ჩვენ შესახებ, კონტაქტი...) */
const findPage = cached('getPage', async (slug: string) => {
  const payload = await getClient()
  const { docs } = await payload.find({ collection: 'pages', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
  return docs[0] ?? null
})

export const getPage = cache(async (slug: string) => (await findPage(slug)) ?? undefined)
