import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { isStaffUser } from '@/access'
import { getClient } from '@/lib/data'

/** ადმინის „გადახედვის“ ღილაკი: მხოლოდ შესულ რედაქციას აჩვენებს დრაფტს */
export async function GET(req: Request) {
  const slug = new URL(req.url).searchParams.get('slug')
  const payload = await getClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!isStaffUser(user) || !slug) return new Response('ნებართვა არ გაქვთ', { status: 403 })
  ;(await draftMode()).enable()
  redirect(`/statia/${encodeURIComponent(slug)}`)
}
