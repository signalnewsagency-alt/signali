import type { Metadata } from 'next'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { listArticles } from '@/lib/data'

export const metadata: Metadata = { title: 'ბლოგები' }

export default async function BlogsPage({ searchParams }: { searchParams: Promise<{ gverdi?: string }> }) {
  const page = pageNum((await searchParams).gverdi)
  const res = await listArticles({ where: { type: { equals: 'blog' } }, limit: 15, page })
  return <ListPage eyebrow="მოსაზრებები" title="ბლოგები" docs={res.docs} page={page} totalPages={res.totalPages} basePath="/blogebi" />
}
