import type { GlobalConfig } from 'payload'

import { isEditor } from '../access'

/** მთავარი გვერდის პარამეტრები: ტოპ-5 ხელით ან ნახვებით */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'მთავარი გვერდი',
  admin: { group: 'შინაარსი' },
  access: { read: () => true, update: isEditor },
  hooks: {
    afterChange: [
      async () => {
        try {
          const { revalidatePath } = await import('next/cache')
          revalidatePath('/')
        } catch {
          // Next.js-ის გარეთ revalidate არ არსებობს
        }
      },
    ],
  },
  fields: [
    {
      name: 'leadMode',
      label: 'დიდი ფანჯარა (მთავარი ამბავი)',
      type: 'select',
      required: true,
      defaultValue: 'latest',
      options: [
        { label: 'ბოლო გამოქვეყნებული ნიუსი', value: 'latest' },
        { label: 'ყველაზე ნანახი ნიუსი', value: 'views' },
      ],
      admin: {
        description: 'ხელით არჩეული სტატია (ქვემოთ) ყოველთვის უპირატესია: თუ აირჩიეთ, დიდ ფანჯარაში პირველი არჩეული ჩანს.',
      },
    },
    {
      name: 'topStories',
      label: 'ტოპ-5: ხელით არჩეული სტატიები',
      type: 'relationship',
      relationTo: 'articles',
      hasMany: true,
      maxRows: 5,
      filterOptions: { _status: { equals: 'published' } },
      admin: {
        description:
          'აირჩიეთ 0-დან 5-მდე სტატია და გადაათრიეთ სასურველ რიგზე: პირველი იქნება დიდი მთავარი ამბავი. ' +
          'დარჩენილი ადგილები ავტომატურად შეივსება: დიდი ფანჯარა ზემოთ არჩეული წესით, გვერდითა ადგილები ყველაზე ნანახით. ' +
          'თუ ველს ცარიელს დატოვებთ, ყველაფერი ავტომატურად დალაგდება.',
      },
    },
    {
      name: 'viewsWindow',
      label: 'ავტომატური შევსება: რომელი პერიოდის ნახვებით',
      type: 'select',
      required: true,
      defaultValue: '2',
      options: [
        { label: 'დღევანდელი', value: '1' },
        { label: 'ბოლო 2 დღე', value: '2' },
        { label: 'ბოლო 7 დღე', value: '7' },
      ],
    },
  ],
}
