import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { isEditor } from '../access'

const urlOrEmpty: TextFieldSingleValidation = (value) =>
  !value || /^https?:\/\/\S+$/i.test(value) ? true : 'ბმული უნდა იწყებოდეს https://-ით'

const social = (name: string, label: string, placeholder: string) => ({
  name,
  label,
  type: 'text' as const,
  validate: urlOrEmpty,
  admin: { placeholder },
})

/** საიტის საერთო პარამეტრები: სოციალური ქსელები და საკონტაქტო ინფორმაცია */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'საიტის პარამეტრები',
  admin: { group: 'პარამეტრები' },
  access: { read: () => true, update: isEditor },
  hooks: {
    afterChange: [
      async () => {
        try {
          const { revalidatePath } = await import('next/cache')
          // ქვედა ნაწილი ყველა გვერდზეა, ამიტომ მთელი საიტი ახლდება
          revalidatePath('/', 'layout')
        } catch {
          // Next.js-ის გარეთ revalidate არ არსებობს
        }
      },
    ],
  },
  fields: [
    {
      name: 'socials',
      label: 'სოციალური ქსელები',
      type: 'group',
      admin: { description: 'ჩაწერეთ გვერდის სრული ბმული. ცარიელი ველის აიქონი საიტზე არ გამოჩნდება.' },
      fields: [
        {
          type: 'row',
          fields: [
            social('facebook', 'Facebook', 'https://www.facebook.com/...'),
            social('instagram', 'Instagram', 'https://www.instagram.com/...'),
          ],
        },
        {
          type: 'row',
          fields: [
            social('youtube', 'YouTube', 'https://www.youtube.com/@...'),
            social('tiktok', 'TikTok', 'https://www.tiktok.com/@...'),
          ],
        },
        {
          type: 'row',
          fields: [social('x', 'X (Twitter)', 'https://x.com/...'), social('telegram', 'Telegram', 'https://t.me/...')],
        },
      ],
    },
    {
      name: 'contact',
      label: 'საკონტაქტო ინფორმაცია',
      type: 'group',
      admin: { description: 'ჩანს „კონტაქტის“ გვერდზე და საიტის ქვედა ნაწილში.' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'email', label: 'ელფოსტა', type: 'email' },
            { name: 'phone', label: 'ტელეფონი', type: 'text', admin: { placeholder: '+995 ...' } },
          ],
        },
        { name: 'address', label: 'მისამართი', type: 'textarea' },
        { name: 'hours', label: 'სამუშაო საათები', type: 'text', admin: { placeholder: 'ორშ–პარ, 10:00–19:00' } },
      ],
    },
  ],
}
