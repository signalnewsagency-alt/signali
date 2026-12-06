import Image from 'next/image'
import React from 'react'

import type { Media as MediaDoc } from '@/payload-types'

import { Mark } from '../Mark'

export const asMedia = (m: unknown): MediaDoc | undefined =>
  m && typeof m === 'object' && 'url' in m ? (m as MediaDoc) : undefined

/** საიტის საკუთარი ფოტოს მისამართს შედარებითად აქცევს, რომ next/image-მა დაამუშაოს */
export const mediaSrc = (url?: string | null) => {
  if (!url) return undefined
  return url.replace(/^https?:\/\/[^/]+(?=\/api\/media\/file\/)/, '')
}

type Props = {
  media: unknown
  size?: 'thumb' | 'card' | 'hero'
  sizes?: string
  priority?: boolean
  ratio?: string
  className?: string
}

/** სტატიის ფოტო. ფოტო თუ არ აქვს, ბრენდის ნაცრისფერი ფონი ჩანს. */
export function Cover({ media, size = 'card', sizes = '(max-width: 768px) 100vw, 50vw', priority, ratio = '3 / 2', className }: Props) {
  const m = asMedia(media)
  const src = mediaSrc(m?.sizes?.[size]?.url || m?.url)
  return (
    <div className={`cover ${className ?? ''}`} style={{ aspectRatio: ratio }}>
      {src ? (
        <Image
          src={src}
          alt={m?.alt || ''}
          fill
          sizes={sizes}
          priority={priority}
          style={{ objectFit: 'cover', objectPosition: `${m?.focalX ?? 50}% ${m?.focalY ?? 50}%` }}
        />
      ) : (
        <div className="cover-empty">
          <Mark size={40} color="currentColor" />
        </div>
      )}
    </div>
  )
}
