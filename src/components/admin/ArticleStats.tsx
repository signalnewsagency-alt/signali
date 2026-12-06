import type { Payload } from 'payload'
import React from 'react'

import { formatCount, getArticleStats } from '@/lib/stats'

type Doc = { id?: number | string } | null | undefined

/** სტატიის რედაქტირებისას, გვერდით ზოლში: ნახვები და მკითხველები */
export async function ArticleStatsField({ data, payload }: { data?: Doc; payload: Payload }) {
  if (!data?.id) return null
  const s = (await getArticleStats(payload, [data.id])).get(String(data.id))
  return (
    <div className="signali-stats">
      <div className="signali-stats__title">სტატისტიკა</div>
      <dl>
        <div>
          <dt>ნახვა სულ</dt>
          <dd>{formatCount(s?.views ?? 0)}</dd>
        </div>
        <div>
          <dt>მკითხველი</dt>
          <dd>{formatCount(s?.visitors ?? 0)}</dd>
        </div>
        <div>
          <dt>დღეს</dt>
          <dd>{formatCount(s?.today ?? 0)}</dd>
        </div>
        <div>
          <dt>7 დღე</dt>
          <dd>{formatCount(s?.week ?? 0)}</dd>
        </div>
      </dl>
      <p className="signali-stats__hint">
        „ნახვა“ ყოველი გახსნაა, „მკითხველი“ კი ცალკეული ადამიანი (ბრაუზერი). ბოტები არ ითვლება.
      </p>
    </div>
  )
}

/** სტატიების სიაში სვეტი „ნახვები“ */
export async function ArticleStatsCell({ rowData, payload }: { rowData?: Doc; payload: Payload }) {
  if (!rowData?.id) return <span>0</span>
  const s = (await getArticleStats(payload, [rowData.id])).get(String(rowData.id))
  return (
    <span title={`მკითხველი: ${formatCount(s?.visitors ?? 0)} · დღეს: ${formatCount(s?.today ?? 0)}`}>
      {formatCount(s?.views ?? 0)}
    </span>
  )
}
