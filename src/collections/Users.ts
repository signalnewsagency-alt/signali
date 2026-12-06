import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminField, roleOf } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'მომხმარებელი', plural: 'მომხმარებლები' },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'name', 'role', 'createdAt'],
    description: 'ვინც თავად დარეგისტრირდა, „მოლოდინშია“. გახსენით და „როლში“ აირჩიეთ ჟურნალისტი ან რედაქტორი.',
    group: 'პარამეტრები',
  },
  // 5 არასწორი პაროლის შემდეგ ანგარიში 15 წუთით იბლოკება (პაროლის გამოცნობისგან დაცვა)
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  access: {
    // ადმინი ყველას ხედავს, დანარჩენები მხოლოდ საკუთარ თავს
    read: ({ req }) =>
      roleOf(req.user) === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false,
    // რეგისტრაცია ყველას შეუძლია (/admin/register); როლს ქვემოთა hook ადგენს
    create: () => true,
    update: ({ req }) =>
      roleOf(req.user) === 'admin' ? true : req.user ? { id: { equals: req.user.id } } : false,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      // პირველი მომხმარებელი ადმინი ხდება; ვინც თავად დარეგისტრირდა, „მოლოდინშია“, სანამ ადმინი როლს არ მისცემს
      async ({ data, operation, req }) => {
        if (operation === 'create' && data) {
          const { totalDocs } = await req.payload.count({ collection: 'users', req, overrideAccess: true })
          if (totalDocs === 0) data.role = 'admin'
          else if (roleOf(req.user) !== 'admin') {
            data.role = 'pending'
            delete data.author
          }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', label: 'სახელი და გვარი', type: 'text' },
    {
      name: 'role',
      label: 'როლი',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      saveToJWT: true,
      // ახალი ანგარიშის როლს beforeValidate hook ადგენს, შეცვლა მხოლოდ ადმინს შეუძლია
      access: { update: isAdminField },
      options: [
        { label: 'მოლოდინში: დარეგისტრირდა, ადმინმა უნდა დაადასტუროს', value: 'pending' },
        { label: 'ადმინი: ყველაფერი შეუძლია', value: 'admin' },
        { label: 'რედაქტორი: ასწორებს და აქვეყნებს', value: 'editor' },
        { label: 'ჟურნალისტი: წერს, მაგრამ არ აქვეყნებს', value: 'journalist' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      label: 'ავტორის პროფილი',
      type: 'relationship',
      relationTo: 'authors',
      saveToJWT: true,
      access: { update: isAdminField },
      admin: {
        position: 'sidebar',
        description: 'ახალ სტატიაზე ავტორად თავისით ჩაიწერება ეს პროფილი.',
      },
    },
  ],
}
