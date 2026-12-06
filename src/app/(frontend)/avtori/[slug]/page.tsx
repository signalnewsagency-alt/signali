import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { ListPage, pageNum } from '@/components/site/ListPage'
import { Cover } from '@/components/site/Media'
import { SocialLinks } from '@/components/site/Social'
import { getBySlug, listArticles } from '@/lib/data'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ gverdi?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getBySlug('authors', (await params).slug)
  return a ? { title: a.name, description: a.bio || undefined } : {}
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { slug } = await params
  const page = pageNum((await searchParams).gverdi)
  const author = await getBySlug('authors', slug)
  if (!author) notFound()
  const res = await listArticles({ where: { authors: { contains: author.id } }, limit: 15, page })
  return (
    <ListPage
      eyebrow={author.position || 'ავტორი'}
      title={author.name}
      intro={
        <div className="author-intro">
          {author.photo && <Cover media={author.photo} size="thumb" ratio="1 / 1" className="avatar" sizes="96px" />}
          <div>
            {author.bio && <p className="dek">{author.bio}</p>}
            <SocialLinks links={author.socials} label={`${author.name}: სოციალური ქსელები`} />
          </div>
        </div>
      }
      docs={res.docs}
      page={page}
      totalPages={res.totalPages}
      basePath={`/avtori/${slug}`}
    />
  )
}
