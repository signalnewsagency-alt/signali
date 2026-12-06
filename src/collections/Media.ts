import type { CollectionConfig } from 'payload'

import { anyone, isEditor, isLoggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'მედია', plural: 'მედია' },
  admin: { group: 'შინაარსი', defaultColumns: ['filename', 'alt', 'credit'] },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isEditor },
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    imageSizes: [
      { name: 'thumb', width: 400, height: 267, position: 'centre' },
      { name: 'card', width: 800, height: 533, position: 'centre' },
      { name: 'hero', width: 1600 },
    ],
    adminThumbnail: 'thumb',
    focalPoint: true,
  },
  fields: [
    {
      name: 'alt',
      label: 'აღწერა (alt)',
      type: 'text',
      required: true,
      admin: { description: 'რა ჩანს ფოტოზე. საჭიროა უსინათლო მკითხველებისა და Google-ისთვის.' },
    },
    { name: 'caption', label: 'წარწერა', type: 'text' },
    { name: 'credit', label: 'ფოტოს ავტორი', type: 'text', admin: { placeholder: 'მაგ. ფოტო: სიგნალი' } },
  ],
}
