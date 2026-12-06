import type { Metadata } from 'next'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { searchArticles } from '@/lib/data'

export const metadata: Metadata = { title: 'ძებნა', robots: { index: false } }

type Props = { searchParams: Promise<{ q?: string; gverdi?: string }> }

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', gverdi } = await searchParams
  const page = pageNum(gverdi)
  const res = await searchArticles(q, page)
  return (
    <ListPage
      eyebrow="ძებნა"
      title={q ? `„${q}“` : 'რას ეძებთ?'}
      intro={
        <form action="/dzebna" className="search big" role="search">
          <label htmlFor="q2" className="sr-only">საძიებო სიტყვა</label>
          <input id="q2" name="q" type="search" defaultValue={q} placeholder="სათაური, სიტყვა ან ჰეშთეგი" autoFocus={!q} />
          <button type="submit">ძებნა</button>
        </form>
      }
      docs={res?.docs || []}
      page={page}
      totalPages={res?.totalPages || 0}
      basePath="/dzebna"
      query={{ q }}
      empty={q ? 'ამ სიტყვით ვერაფერი მოიძებნა.' : 'ჩაწერეთ სიტყვა ზემოთ.'}
    />
  )
}
