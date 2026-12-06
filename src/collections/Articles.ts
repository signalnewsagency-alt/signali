import {
  BlocksFeature,
  FixedToolbarFeature,
  lexicalEditor,
  LinkFeature,
} from '@payloadcms/richtext-lexical'
import { APIError, slugField, type CollectionConfig } from 'payload'

import { isEditor, isLoggedIn, isStaffUser, roleOf } from '../access'
import { Embed } from '../blocks/Embed'
import { trackView } from '../endpoints/trackView'
import { refreshSite } from '../lib/cache'
import { slugify, slugifyKa } from '../lib/slugify'

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: 'სტატია', plural: 'სტატიები' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'type', 'stage', '_status', 'publishedAt', 'stats'],
    listSearchableFields: ['title', 'lead'],
    group: 'შინაარსი',
    preview: (doc) => (doc?.slug ? `/next/preview?slug=${encodeURIComponent(String(doc.slug))}` : null),
    pagination: { defaultLimit: 25 },
  },
  defaultSort: '-publishedAt',
  // ავტომატური შენახვა: წერისას ყოველ რამდენიმე წამში ინახება დრაფტად,
  // ასე რომ ინტერნეტის გათიშვის ან ფანჯრის დახურვისას ტექსტი არ იკარგება.
  // გამოქვეყნებულ სტატიაზე ავტომატური შენახვა საიტს არ ცვლის, სანამ „Publish changes“-ს არ დააჭერთ.
  versions: { drafts: { autosave: { interval: 3000 } }, maxPerDoc: 30 },
  access: {
    // საიტის სტუმარი მხოლოდ გამოქვეყნებულს ხედავს, რედაქცია ყველაფერს
    read: ({ req }) => (isStaffUser(req.user) ? true : { _status: { equals: 'published' } }),
    create: isLoggedIn,
    // ჟურნალისტი მხოლოდ საკუთარ სტატიას ასწორებს
    update: ({ req }) => {
      const role = roleOf(req.user)
      if (role === 'admin' || role === 'editor') return true
      return role === 'journalist' && req.user ? { createdBy: { equals: req.user.id } } : false
    },
    delete: isEditor,
  },
  endpoints: [{ path: '/:id/view', method: 'post', handler: trackView }],
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create' && req.user && !data.createdBy) data.createdBy = req.user.id
        if (roleOf(req.user) === 'journalist' && data._status === 'published') {
          throw new APIError(
            'ჟურნალისტს გამოქვეყნება არ შეუძლია. შეინახეთ დრაფტად და „ეტაპში“ აირჩიეთ „განხილვაზე“.',
            403,
            undefined,
            true,
          )
        }
        if (data._status === 'published') {
          if (data.publishMode === 'scheduled') {
            if (!data.publishedAt) data.publishedAt = new Date().toISOString()
          } else {
            // „ახლავე“: დრო იწერება პირველი გამოქვეყნებისას. უკვე გამოქვეყნებულის რედაქტირება დროს არ ცვლის.
            // მთავარი ცხრილი ბოლო გამოქვეყნებულ ვერსიას ინახავს (დრაფტი მხოლოდ ვერსიებშია)
            const id = originalDoc?.id
            const current = id
              ? await req.payload
                  .findByID({ collection: 'articles', id, depth: 0, draft: false, overrideAccess: true, req })
                  .catch(() => null)
              : null
            const wasPublished = current?._status === 'published'
            if (!wasPublished || !data.publishedAt) data.publishedAt = new Date().toISOString()
          }
        }
        return data
      },
      // ჰეშთეგები: ჩაწერილი სიტყვებიდან ახალ ჰეშთეგს თავისით ქმნის ან არსებულს პოულობს
      async ({ data, req }) => {
        if (!Array.isArray(data.hashtags)) return data
        const names = [
          ...new Map(
            (data.hashtags as string[])
              .map((t) => String(t).replace(/^#+/, '').replace(/\s+/g, ' ').trim())
              .filter(Boolean)
              .map((name) => [slugifyKa(name), name] as const)
              .filter(([slug]) => Boolean(slug)),
          ),
        ]
        const ids: (number | string)[] = []
        for (const [slug, name] of names) {
          const found = await req.payload.find({
            collection: 'tags',
            where: { slug: { equals: slug } },
            limit: 1,
            depth: 0,
            req,
          })
          const tag =
            found.docs[0] ||
            (await req.payload.create({ collection: 'tags', data: { name, slug } as never, req }))
          ids.push(tag.id)
        }
        data.hashtags = names.map(([, name]) => name)
        data.tags = ids
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        if (req.context?.disableRevalidate) return doc
        // ავტომატური შენახვა მხოლოდ დრაფტს ცვლის: საიტი არ ახლდება
        if (req.query?.autosave === 'true' || req.query?.autosave === true) return doc
        // სტატია ჩანს მთავარზე, კატეგორიაში, ავტორთან, ჰეშთეგში...: მთელი საიტის ქეში ახლდება
        if (doc._status === 'published' || previousDoc?._status === 'published') await refreshSite()
        return doc
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        if (doc?._status === 'published') await refreshSite()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'title',
      label: 'სათაური',
      type: 'text',
      required: true,
      maxLength: 200,
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'შინაარსი',
          fields: [
            {
              name: 'lead',
              label: 'ლიდი',
              type: 'textarea',
              maxLength: 400,
              admin: { description: 'მოკლე აღწერა (1–2 წინადადება). ჩანს ბარათზე და სათაურის ქვეშ.' },
            },
            {
              name: 'cover',
              label: 'მთავარი ფოტო',
              type: 'upload',
              relationTo: 'media',
              filterOptions: { mimeType: { contains: 'image' } },
            },
            {
              name: 'body',
              label: 'ტექსტი',
              type: 'richText',
              required: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures.filter((f) => f.key !== 'link'),
                  // ბმული როგორც ვიკიპედიაში: სიტყვა → სხვა სტატია, ჰეშთეგი, ავტორი, კატეგორია ან გარე საიტი
                  LinkFeature({ enabledCollections: ['articles', 'tags', 'authors', 'categories', 'pages'], maxDepth: 1 }),
                  FixedToolbarFeature(),
                  BlocksFeature({ blocks: [Embed] }),
                ],
              }),
              admin: {
                description:
                  'ბმული: მონიშნეთ სიტყვა და დააჭირეთ 🔗 (ან Ctrl/Cmd+K). „Internal link“ სხვა სტატიაზე მიუთითებს, „Custom URL“ გარე საიტზე. ფოტო: აკრიფეთ „/“ → Upload. ვიდეო: „/“ → ვიდეო / ჩასმა.',
              },
            },
            {
              name: 'sources',
              label: 'წყაროები',
              type: 'array',
              labels: { singular: 'წყარო', plural: 'წყაროები' },
              admin: {
                description:
                  'ბლოგს წყაროები აუცილებლად მიუთითეთ (ნიუსზეც შეიძლება). საიტზე ტექსტის ბოლოს „წყაროების“ სიად გამოჩნდება.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'title',
                      label: 'დასახელება',
                      type: 'text',
                      required: true,
                      admin: { width: '45%', placeholder: 'მაგ. საქსტატი, 2026 წლის ანგარიში' },
                    },
                    {
                      name: 'url',
                      label: 'ბმული (არასავალდებულო)',
                      type: 'text',
                      validate: (v: string | null | undefined) =>
                        !v || /^https?:\/\/\S+$/i.test(v) ? true : 'ბმული უნდა იწყებოდეს https://-ით',
                      admin: { width: '55%', placeholder: 'https://...' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'ვიდეო და გალერეა',
          fields: [
            {
              name: 'video',
              label: 'მთავარი ვიდეო',
              type: 'group',
              admin: { description: 'შეავსეთ ერთ-ერთი: ბმული ან ატვირთული ფაილი. გრძელი ვიდეო ჯობს YouTube-ზე იყოს.' },
              fields: [
                { name: 'url', label: 'YouTube / Facebook / Vimeo ბმული', type: 'text' },
                {
                  name: 'file',
                  label: 'ან ვიდეო ფაილი',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { mimeType: { contains: 'video' } },
                },
              ],
            },
            {
              name: 'gallery',
              label: 'ფოტო გალერეა',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              filterOptions: { mimeType: { contains: 'image' } },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seo',
              type: 'group',
              label: false,
              admin: { description: 'ცარიელი ველის შემთხვევაში გამოიყენება სათაური, ლიდი და მთავარი ფოტო.' },
              fields: [
                { name: 'title', label: 'სათაური Google-სა და Facebook-ისთვის', type: 'text', maxLength: 70 },
                { name: 'description', label: 'აღწერა', type: 'textarea', maxLength: 160 },
                { name: 'image', label: 'გაზიარების ფოტო', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
      ],
    },

    // ---- გვერდითა ზოლი ----
    {
      name: 'stats',
      label: 'ნახვები',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: {
          Field: '/components/admin/ArticleStats#ArticleStatsField',
          Cell: '/components/admin/ArticleStats#ArticleStatsCell',
        },
      },
    },
    slugField({ useAsSlug: 'title', slugify, position: 'sidebar' }),
    {
      name: 'type',
      label: 'ტიპი',
      type: 'select',
      required: true,
      defaultValue: 'news',
      options: [
        { label: 'ნიუსი', value: 'news' },
        { label: 'ბლოგი', value: 'blog' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'category',
      label: 'კატეგორია',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      index: true,
      admin: { position: 'sidebar' },
    },
    {
      name: 'hashtags',
      label: 'ჰეშთეგები',
      type: 'text',
      hasMany: true,
      maxRows: 15,
      admin: {
        position: 'sidebar',
        placeholder: 'ჩაწერეთ და დააჭირეთ Enter',
        description: 'მაგ. თბილისი ↵ არჩევნები ↵. # არ არის საჭირო. ახალი ჰეშთეგი თავისით შეიქმნება.',
      },
    },
    {
      // ჰეშთეგების ბაზაში დაკავშირება: ზემოთა ველიდან ავტომატურად ივსება
      name: 'tags',
      type: 'relationship',
      relationTo: 'tags',
      hasMany: true,
      admin: { hidden: true },
    },
    {
      name: 'authors',
      label: 'ავტორ(ებ)ი',
      type: 'relationship',
      relationTo: 'authors',
      hasMany: true,
      required: true,
      defaultValue: ({ user }) => {
        const a = (user as { author?: number | string | { id: number | string } } | null)?.author
        if (!a) return undefined
        return [typeof a === 'object' ? a.id : a]
      },
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishMode',
      label: 'გამოქვეყნება',
      type: 'radio',
      defaultValue: 'now',
      options: [
        { label: 'ახლავე', value: 'now' },
        { label: 'დაგეგმვა', value: 'scheduled' },
      ],
      admin: {
        position: 'sidebar',
        layout: 'horizontal',
        description: '„ახლავე“: დრო ჩაიწერება გამოქვეყნების ღილაკზე დაჭერისას. „დაგეგმვა“: თქვენ მიუთითებთ დროს.',
      },
    },
    {
      name: 'publishedAt',
      label: 'გამოქვეყნების თარიღი და დრო',
      type: 'date',
      index: true,
      admin: {
        position: 'sidebar',
        condition: (data) => data?.publishMode === 'scheduled' || data?._status === 'published',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMMM yyyy, HH:mm' },
        description: 'მომავალი დრო თუ მიუთითეთ, სტატია საიტზე სწორედ მაშინ გამოჩნდება.',
      },
    },
    {
      name: 'stage',
      label: 'ეტაპი',
      type: 'select',
      defaultValue: 'writing',
      options: [
        { label: 'იწერება', value: 'writing' },
        { label: 'განხილვაზე', value: 'review' },
      ],
      admin: {
        position: 'sidebar',
        description: 'ჟურნალისტი დასრულებულ სტატიაზე ირჩევს „განხილვაზე“, რედაქტორი აქვეყნებს.',
      },
    },
    {
      // ძველი ველი: ტოპ-5 ახლა ადმინი → „მთავარი გვერდი“-დან იმართება.
      // ბაზის სვეტი შენარჩუნებულია; Neon-ზე გადასვლისას მიგრაციით წაიშლება.
      name: 'pinned',
      type: 'checkbox',
      defaultValue: false,
      admin: { hidden: true },
    },
    {
      name: 'createdBy',
      type: 'relationship',
      relationTo: 'users',
      admin: { hidden: true },
    },
  ],
}
