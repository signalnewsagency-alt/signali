import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { getBySlug, listArticles } from '@/lib/data'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ gverdi?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getBySlug('tags', (await params).slug)
  return t ? { title: `#${t.name}` } : {}
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params
  const page = pageNum((await searchParams).gverdi)
  const tag = await getBySlug('tags', slug)
  if (!tag) notFound()
  const res = await listArticles({ where: { tags: { contains: tag.id } }, limit: 15, page })
  return (
    <ListPage eyebrow="ჰეშთეგი" title={`#${tag.name}`} docs={res.docs} page={page} totalPages={res.totalPages} basePath={`/tag/${slug}`} />
  )
}
