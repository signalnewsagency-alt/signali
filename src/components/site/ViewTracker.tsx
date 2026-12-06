'use client'

import { useEffect } from 'react'

/** სტატიის გახსნისას ნახვას ერთხელ აგზავნის */
export function ViewTracker({ id }: { id: number | string }) {
  useEffect(() => {
    const t = setTimeout(() => {
      fetch(`/api/articles/${id}/view`, { method: 'POST', keepalive: true }).catch(() => {})
    }, 1500) // 1.5 წამი: შემთხვევითი გახსნა-დახურვა არ ჩაითვალოს
    return () => clearTimeout(t)
  }, [id])
  return null
}
