import { slugField, type CollectionConfig } from 'payload'

import { anyone, isEditor, isLoggedIn } from '../access'
import { slugify } from '../lib/slugify'

async function revalidateSite() {
  try {
    const { revalidatePath } = await import('next/cache')
    // კატეგორია მენიუშია, ანუ ყველა გვერდზე: მთელი საიტი ახლდება
    revalidatePath('/', 'layout')
  } catch {
    // Next.js-ის გარეთ (seed) revalidate არ არსებობს
  }
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'კატეგორია', plural: 'კატეგორიები' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'showInMenu'],
    group: 'შინაარსი',
    description:
      'ახალი კატეგორია: „Create New“ → სახელი → შენახვა. ის მაშინვე გამოჩნდება საიტის მენიუში, მთავარ გვერდზე და სტატიის ფორმაში.',
  },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        if (!req.context?.disableRevalidate) await revalidateSite()
        return doc
      },
    ],
    afterDelete: [
      async ({ doc }) => {
        await revalidateSite()
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', label: 'სახელი', type: 'text', required: true },
    {
      name: 'description',
      label: 'მოკლე აღწერა',
      type: 'textarea',
      admin: { description: 'არასავალდებულო. ჩანს კატეგორიის გვერდზე სათაურის ქვეშ და Google-ში.' },
    },
    slugField({ useAsSlug: 'name', slugify }),
    {
      name: 'order',
      label: 'რიგითობა მენიუში',
      type: 'number',
      defaultValue: 100,
      admin: { position: 'sidebar', description: 'პატარა რიცხვი = მენიუში უფრო წინ (10, 20, 30...).' },
    },
    {
      name: 'showInMenu',
      label: 'ჩანდეს ზედა მენიუში',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}

export const Tags: CollectionConfig = {
  slug: 'tags',
  labels: { singular: 'ჰეშთეგი', plural: 'ჰეშთეგები' },
  admin: { useAsTitle: 'name', group: 'შინაარსი' },
  // ჟურნალისტსაც შეუძლია ახალი ჰეშთეგის შექმნა სტატიის წერისას
  access: { read: anyone, create: isLoggedIn, update: isEditor, delete: isEditor },
  fields: [
    { name: 'name', label: 'ჰეშთეგი', type: 'text', required: true },
    slugField({ useAsSlug: 'name', slugify }),
  ],
}

export const Authors: CollectionConfig = {
  slug: 'authors',
  labels: { singular: 'ავტორი', plural: 'ავტორები' },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'position'], group: 'შინაარსი' },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  fields: [
    { name: 'name', label: 'სახელი და გვარი', type: 'text', required: true },
    slugField({ useAsSlug: 'name', slugify }),
    { name: 'position', label: 'პოზიცია', type: 'text', admin: { placeholder: 'მაგ. პოლიტიკის ჟურნალისტი' } },
    { name: 'photo', label: 'ფოტო', type: 'upload', relationTo: 'media' },
    { name: 'bio', label: 'ბიოგრაფია', type: 'textarea' },
    {
      name: 'socials',
      label: 'სოციალური ქსელები',
      type: 'group',
      fields: [
        { type: 'row', fields: [
          { name: 'facebook', label: 'Facebook', type: 'text' },
          { name: 'x', label: 'X (Twitter)', type: 'text' },
          { name: 'instagram', label: 'Instagram', type: 'text' },
        ] },
      ],
    },
  ],
}
