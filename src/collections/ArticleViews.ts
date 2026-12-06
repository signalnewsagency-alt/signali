import type { CollectionConfig } from 'payload'

import { isAdmin, roleOf } from '../access'

/**
 * ნახვები ინახება დღეების მიხედვით (სტატია + დღე + რაოდენობა),
 * რომ ტოპ-5 ბოლო 48 საათით დალაგდეს და არა მთელი დროით.
 */
export const ArticleViews: CollectionConfig = {
  slug: 'article-views',
  labels: { singular: 'ნახვა', plural: 'ნახვები' },
  admin: { hidden: ({ user }) => roleOf(user) !== 'admin', group: 'პარამეტრები' },
  access: { read: isAdmin, create: () => false, update: () => false, delete: isAdmin },
  indexes: [{ fields: ['article', 'day'], unique: true }],
  fields: [
    { name: 'article', type: 'relationship', relationTo: 'articles', required: true, index: true },
    { name: 'day', type: 'text', required: true, index: true },
    { name: 'count', label: 'ნახვა', type: 'number', required: true, defaultValue: 0 },
    { name: 'visitors', label: 'მკითხველი', type: 'number', defaultValue: 0 },
  ],
}
