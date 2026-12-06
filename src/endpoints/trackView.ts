import type { PayloadHandler } from 'payload'

import { dayKey } from '../lib/format'

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget/i

/**
 * POST /api/articles/:id/view
 * ერთი ბრაუზერიდან ერთი სტატია 6 საათში ერთხელ ითვლება, ბოტები არ ითვლება.
 */
export const trackView: PayloadHandler = async (req) => {
  const id = req.routeParams?.id as string | undefined
  const ua = req.headers.get('user-agent') || ''
  if (!id || BOT_RE.test(ua)) return Response.json({ counted: false })

  const cookieName = `sv_${id}`
  const cookies = req.headers.get('cookie') || ''
  if (cookies.split(/;\s*/).some((c) => c.startsWith(`${cookieName}=`))) {
    return Response.json({ counted: false })
  }

  const day = dayKey()
  const { docs } = await req.payload.find({
    collection: 'article-views',
    where: { and: [{ article: { equals: id } }, { day: { equals: day } }] },
    limit: 1,
    depth: 0,
  })

  if (docs[0]) {
    await req.payload.update({
      collection: 'article-views',
      id: docs[0].id,
      data: { count: (docs[0].count || 0) + 1 },
    })
  } else {
    await req.payload.create({
      collection: 'article-views',
      data: { article: Number(id) || id, day, count: 1 } as never,
    })
  }

  return Response.json(
    { counted: true },
    { headers: { 'Set-Cookie': `${cookieName}=1; Path=/; Max-Age=21600; SameSite=Lax` } },
  )
}
