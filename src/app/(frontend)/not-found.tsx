import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <div className="wrap empty-state">
      <h1 className="headline lg">გვერდი ვერ მოიძებნა</h1>
      <p>შესაძლოა ბმული შეიცვალა ან სტატია წაიშალა. <Link href="/">მთავარ გვერდზე დაბრუნება</Link></p>
    </div>
  )
}
