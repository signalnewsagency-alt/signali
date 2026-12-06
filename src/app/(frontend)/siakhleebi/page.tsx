import type { Metadata } from 'next'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { listArticles } from '@/lib/data'

export const metadata: Metadata = { title: 'ყველა სიახლე' }

export default async function LatestPage({ searchParams }: { searchParams: Promise<{ gverdi?: string }> }) {
  const page = pageNum((await searchParams).gverdi)
  const res = await listArticles({ limit: 20, page })
  return <ListPage eyebrow="ქრონოლოგიურად" title="ყველა სიახლე" docs={res.docs} page={page} totalPages={res.totalPages} basePath="/siakhleebi" />
}
