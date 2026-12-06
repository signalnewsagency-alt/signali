import React from 'react'

/** სიგნალის „S“ ნიშანი: ორი ერთმანეთში გადაბმული კაუჭი */
export function Mark({ size = 32, color = 'var(--red, #E31E24)', title }: { size?: number; color?: string; title?: string }) {
  const piece = 'M218 0H104C46 0 0 50 0 116c0 22 3 40 8 56h55c-5-15-8-33-8-54 0-41 25-70 58-70h105z'
  return (
    <svg
      width={size}
      height={(size * 250) / 228}
      viewBox="0 0 228 250"
      role={title ? 'img' : 'presentation'}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={piece} fill={color} />
      <path d={piece} fill={color} transform="rotate(180 114 125)" />
    </svg>
  )
}
