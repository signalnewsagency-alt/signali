import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/** საწყისი კატეგორიები: საიტის მენიუსა და ადმინისთვის. არსებულს არ ეხება. */
const CATEGORIES = [
  { name: 'პოლიტიკა', slug: 'politika', order: 10 },
  { name: 'საზოგადოება', slug: 'sazogadoeba', order: 20 },
  { name: 'ეკონომიკა', slug: 'ekonomika', order: 30 },
  { name: 'საერთაშორისო ამბები', slug: 'saertashoriso-ambebi', order: 40 },
  { name: 'კრიმინალი', slug: 'kriminali', order: 50 },
  { name: 'კულტურა', slug: 'kultura', order: 60 },
]

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  for (const c of CATEGORIES) {
    const { totalDocs } = await payload.count({
      collection: 'categories',
      where: { slug: { equals: c.slug } },
      req,
    })
    if (totalDocs > 0) continue
    await payload.create({
      collection: 'categories',
      data: { ...c, showInMenu: true, generateSlug: false },
      req,
      context: { disableRevalidate: true },
    })
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({
    collection: 'categories',
    where: { slug: { in: CATEGORIES.map((c) => c.slug) } },
    req,
    context: { disableRevalidate: true },
  })
}
