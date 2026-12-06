import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/**
 * საიტის რეალური ელფოსტა და Facebook. ადმინში უკვე შეცვლილ მნიშვნელობას არ ეხება:
 * იწერება მხოლოდ ცარიელ ან seed-ის სანიმუშო ველში. სანიმუშო ბმულები (მთავარი გვერდები) იშლება.
 */
const EMAIL = 'signalnewsagency@gmail.com'
const FACEBOOK = 'https://www.facebook.com/profile.php?id=61594128553893'

const PLACEHOLDER_EMAIL = 'info@signali.com.ge'
const PLACEHOLDER_SOCIALS: Record<string, string> = {
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  youtube: 'https://www.youtube.com/',
  tiktok: 'https://www.tiktok.com/',
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, req })
  const socials: Record<string, string | null | undefined> = { ...(settings.socials ?? {}) }
  const contact = { ...(settings.contact ?? {}) }

  for (const [key, placeholder] of Object.entries(PLACEHOLDER_SOCIALS)) {
    if (socials[key] === placeholder) socials[key] = null
  }
  if (!socials.facebook) socials.facebook = FACEBOOK
  if (!contact.email || contact.email === PLACEHOLDER_EMAIL) contact.email = EMAIL

  await payload.updateGlobal({
    slug: 'site-settings',
    data: { socials, contact } as never,
    req,
    context: { disableRevalidate: true },
  })
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, req })
  const socials = { ...(settings.socials ?? {}) }
  const contact = { ...(settings.contact ?? {}) }
  if (socials.facebook === FACEBOOK) socials.facebook = null
  if (contact.email === EMAIL) contact.email = null

  await payload.updateGlobal({
    slug: 'site-settings',
    data: { socials, contact } as never,
    req,
    context: { disableRevalidate: true },
  })
}
