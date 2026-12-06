import Link from 'next/link'
import React from 'react'

import type { Article } from '@/payload-types'

import { ListItem } from './Cards'

type Props = {
  eyebrow?: string
  title: string
  intro?: React.ReactNode
  docs: Article[]
  page: number
  totalPages: number
  basePath: string
  query?: Record<string, string>
  empty?: string
}

/** სიის გვერდი (კატეგორია, ჰეშთეგი, ავტორი, ბლოგები, ძებნა) გვერდებად დაყოფით */
export function ListPage({ eyebrow, title, intro, docs, page, totalPages, basePath, query = {}, empty }: Props) {
  const href = (p: number) => {
    const params = new URLSearchParams({ ...query, ...(p > 1 ? { gverdi: String(p) } : {}) })
    const qs = params.toString()
    return qs ? `${basePath}?${qs}` : basePath
  }
  return (
    <div className="wrap list-page">
      <header className="list-head">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="headline xxl">{title}</h1>
        {intro}
      </header>
      {docs.length === 0 ? (
        <p className="empty">{empty || 'სტატიები ჯერ არ არის.'}</p>
      ) : (
        <div className="list">{docs.map((a) => <ListItem key={a.id} article={a} />)}</div>
      )}
      {totalPages > 1 && (
        <nav className="pager" aria-label="გვერდები">
          {page > 1 ? <Link href={href(page - 1)}>← წინა</Link> : <span />}
          <span>{page} / {totalPages}</span>
          {page < totalPages ? <Link href={href(page + 1)}>შემდეგი →</Link> : <span />}
        </nav>
      )}
    </div>
  )
}

export const pageNum = (v?: string) => Math.max(1, Number.parseInt(v || '1', 10) || 1)
