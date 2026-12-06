import type { PayloadHandler } from 'payload'

import { dayKey } from '../lib/format'

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|curl|wget/i

const VIEW_WINDOW = 30 * 60 // 30 წუთი: იმავე ბრაუზერიდან refresh-ები ერთ ნახვად ითვლება
const VISITOR_WINDOW = 365 * 24 * 60 * 60 // 1 წელი: ერთი ბრაუზერი ერთ მკითხველად ითვლება

/**
 * POST /api/articles/:id/view
 * ნახვა: სტატიის გახსნა (იმავე ბრაუზერიდან 30 წუთში ერთხელ).
 * მკითხველი: ბრაუზერი, რომელსაც ეს სტატია პირველად გახსნა.
 * ბოტები არ ითვლება.
 */
export const trackView: PayloadHandler = async (req) => {
  const id = req.routeParams?.id as string | undefined
  const ua = req.headers.get('user-agent') || ''
  if (!id || !/^\d+$/.test(id) || BOT_RE.test(ua)) return Response.json({ counted: false })

  const cookies = (req.headers.get('cookie') || '').split(/;\s*/)
  const has = (name: string) => cookies.some((c) => c.startsWith(`${name}=`))
  const viewCookie = `sv_${id}`
  const visitorCookie = `sr_${id}`
  if (has(viewCookie)) return Response.json({ counted: false })
  const newVisitor = !has(visitorCookie)

  try {
    const day = dayKey()
    const { docs } = await req.payload.find({
      collection: 'article-views',
      where: { and: [{ article: { equals: id } }, { day: { equals: day } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })

    if (docs[0]) {
      await req.payload.update({
        collection: 'article-views',
        id: docs[0].id,
        data: { count: (docs[0].count || 0) + 1, visitors: (docs[0].visitors || 0) + (newVisitor ? 1 : 0) },
        overrideAccess: true,
      })
    } else {
      await req.payload.create({
        collection: 'article-views',
        data: { article: Number(id), day, count: 1, visitors: newVisitor ? 1 : 0 },
        overrideAccess: true,
      })
    }

  } catch {
    // არარსებული სტატია ან ბაზის შეცდომა: ნახვა უბრალოდ არ ითვლება
    return Response.json({ counted: false })
  }

  // cookie მხოლოდ ამ სტატიის მისამართზე იგზავნება, საიტის სხვა მოთხოვნებს არ ამძიმებს
  const path = `/api/articles/${id}`
  const headers = new Headers()
  headers.append('Set-Cookie', `${viewCookie}=1; Path=${path}; Max-Age=${VIEW_WINDOW}; SameSite=Lax; Secure`)
  if (newVisitor) headers.append('Set-Cookie', `${visitorCookie}=1; Path=${path}; Max-Age=${VISITOR_WINDOW}; SameSite=Lax; Secure`)
  return Response.json({ counted: true }, { headers })
}
