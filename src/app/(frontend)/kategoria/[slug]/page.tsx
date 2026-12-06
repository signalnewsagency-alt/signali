import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { getBySlug, listArticles } from '@/lib/data'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ gverdi?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getBySlug('categories', (await params).slug)
  return c ? { title: c.name, description: c.description || undefined, alternates: { canonical: `/kategoria/${c.slug}` } } : {}
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const page = pageNum((await searchParams).gverdi)
  const category = await getBySlug('categories', slug)
  if (!category) notFound()
  const res = await listArticles({ where: { category: { equals: category.id } }, limit: 15, page })
  return (
    <ListPage
      eyebrow="კატეგორია"
      title={category.name}
      intro={category.description ? <p className="dek">{category.description}</p> : undefined}
      docs={res.docs} page={page} totalPages={res.totalPages} basePath={`/kategoria/${slug}`} />
  )
}
