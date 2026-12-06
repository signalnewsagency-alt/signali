import { FixedToolbarFeature, lexicalEditor, LinkFeature } from '@payloadcms/richtext-lexical'
import { slugField, type CollectionConfig } from 'payload'

import { isEditor } from '../access'
import { slugify } from '../lib/slugify'

/** ცალკე გვერდები: „ჩვენ შესახებ“, „კონტაქტი“, „კონფიდენციალურობა“... მისამართი: /<slug> */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'გვერდი', plural: 'გვერდები' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
    group: 'შინაარსი',
    description: 'გვერდი საიტზე იხსნება მისამართზე signali.com.ge/<ბმული>, მაგ. /chven-shesakheb ან /kontaqti.',
  },
  access: { read: () => true, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        if (req.context?.disableRevalidate) return doc
        try {
          const { revalidatePath } = await import('next/cache')
          revalidatePath(`/${doc.slug}`)
          if (previousDoc?.slug && previousDoc.slug !== doc.slug) revalidatePath(`/${previousDoc.slug}`)
        } catch {
          // Next.js-ის გარეთ revalidate არ არსებობს
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'title', label: 'სათაური', type: 'text', required: true },
    { name: 'intro', label: 'მოკლე აღწერა', type: 'textarea', admin: { description: 'სათაურის ქვეშ და Google-ში ჩანს.' } },
    {
      name: 'body',
      label: 'ტექსტი',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((f) => f.key !== 'link'),
          LinkFeature({ enabledCollections: ['articles', 'pages', 'categories', 'authors'], maxDepth: 1 }),
          FixedToolbarFeature(),
        ],
      }),
    },
    slugField({ useAsSlug: 'title', slugify, position: 'sidebar' }),
    {
      name: 'showContact',
      label: 'ტექსტის ქვეშ ჩანდეს საკონტაქტო ინფორმაცია და სოციალური ქსელები',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'მონაცემები იცვლება: პარამეტრები → საიტის პარამეტრები.',
      },
    },
  ],
}
