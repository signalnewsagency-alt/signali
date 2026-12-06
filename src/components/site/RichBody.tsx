import { LinkJSXConverter, RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import Image from 'next/image'
import React from 'react'

import type { Media as MediaDoc } from '@/payload-types'

import { mediaSrc } from './Media'

/** YouTube/Vimeo/Facebook ბმულიდან ჩასასმელი მისამართი */
export function embedSrc(url: string): string | null {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop()
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
    }
    if (host === 'vimeo.com') return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean).pop()}`
    if (host.endsWith('facebook.com') || host === 'fb.watch')
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`
    return null
  } catch {
    return null
  }
}

export function VideoEmbed({ url, caption }: { url: string; caption?: string | null }) {
  const src = embedSrc(url)
  return (
    <figure className="embed">
      {src ? (
        <div className="embed-frame">
          <iframe src={src} title={caption || 'ვიდეო'} loading="lazy" allowFullScreen allow="encrypted-media; picture-in-picture" />
        </div>
      ) : (
        <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    // შიდა ბმული (როგორც ვიკიპედიაში): სხვა სტატიაზე, ჰეშთეგზე, ავტორზე ან კატეგორიაზე
    internalDocToHref: ({ linkNode }) => {
      const ref = linkNode.fields.doc
      const slug = (ref?.value as { slug?: string } | undefined)?.slug
      if (!ref || !slug) return '#'
      const base: Record<string, string> = { articles: 'statia', tags: 'tag', authors: 'avtori', categories: 'kategoria' }
      if (ref.relationTo === 'pages') return `/${slug}`
      return `/${base[ref.relationTo] ?? 'statia'}/${slug}`
    },
  }),
  upload: ({ node }) => {
    const m = node.value as Partial<MediaDoc> | undefined
    if (!m || typeof m !== 'object' || !m.mimeType?.startsWith('image') || !m.url) return null
    const src = mediaSrc(m.sizes?.hero?.url || m.url)!
    return (
      <figure className="inline-figure">
        <Image src={src} alt={m.alt || ''} width={m.width || 1600} height={m.height || 1000} sizes="(max-width: 760px) 100vw, 720px" />
        {(m.caption || m.credit) && (
          <figcaption>
            {m.caption} {m.credit && <span className="credit">{m.credit}</span>}
          </figcaption>
        )}
      </figure>
    )
  },
  blocks: {
    embed: ({ node }: { node: { fields: { url: string; caption?: string } } }) => <VideoEmbed url={node.fields.url} caption={node.fields.caption} />,
  },
})

export function RichBody({ data }: { data: unknown }) {
  if (!data) return null
  return <RichText data={data as SerializedEditorState} converters={converters} className="article-body" />
}
