import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import type { Payload } from 'payload'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Articles } from './collections/Articles'
import { Homepage } from './globals/Homepage'
import { SiteSettings } from './globals/SiteSettings'
import { ArticleViews } from './collections/ArticleViews'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Authors, Categories, Tags } from './collections/Taxonomy'
import { Users } from './collections/Users'
import { pgPool } from './lib/dbPool'
import { migrations } from './migrations'
import { netlifyBlobsAdapter } from './storage/netlifyBlobs'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Netlify Database თავისით აწვდის NETLIFY_DB_URL-ს (ძველ ვერსიაში NETLIFY_DATABASE_URL); ლოკალურად SQLite ფაილია
const DATABASE_URL =
  process.env.DATABASE_URL ||
  process.env.NETLIFY_DB_URL ||
  process.env.NETLIFY_DATABASE_URL ||
  'file:./signali.db'

const db = DATABASE_URL.startsWith('postgres')
  ? postgresAdapter({
      pool: pgPool(DATABASE_URL),
      // ბაზის სტრუქტურა იცვლება მიგრაციებით (src/migrations); Netlify-ზე build-ისას სრულდება
      push: false,
      prodMigrations: migrations,
    })
  : sqliteAdapter({ client: { url: DATABASE_URL } })

// ფოტო/ვიდეო: R2 (თუ მითითებულია) → Netlify Blobs (Netlify-ზე) → ლოკალური დისკი
const r2Enabled = Boolean(process.env.R2_BUCKET && process.env.R2_ACCESS_KEY_ID)
const onNetlify = Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.SITE_ID)
const blobsEnabled = !r2Enabled && onNetlify

/**
 * ADMIN_EMAILS (Netlify-ის საიდუმლო ცვლადი, მძიმით გამოყოფილი): ამ ელფოსტის ანგარიშები
 * ყოველ გაშვებაზე ადმინი ხდება. ელფოსტა კოდში არ იწერება, რადგან GitHub-ის საცავი საჯაროა.
 */
async function ensureAdmins(payload: Payload) {
  const emails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  if (!emails.length) return
  try {
    const { docs } = await payload.update({
      collection: 'users',
      where: { and: [{ email: { in: emails } }, { role: { not_equals: 'admin' } }] },
      data: { role: 'admin' },
      overrideAccess: true,
    })
    if (docs.length) payload.logger.info(`ADMIN_EMAILS: ${docs.length} ანგარიშს მიენიჭა ადმინის როლი`)
  } catch (err) {
    payload.logger.error({ err, msg: 'ADMIN_EMAILS: ადმინის მინიჭება ვერ მოხერხდა' })
  }
}

export default buildConfig({
  onInit: ensureAdmins,
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || process.env.URL || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · სიგნალი',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      // რეგისტრაცია: ბმული შესვლის გვერდზე და ცალკე გვერდი /admin/register
      afterLogin: ['/components/admin/RegisterLink#RegisterLink'],
      beforeDashboard: ['/components/admin/PendingNotice#PendingNotice', '/components/admin/ViewsDashboard#ViewsDashboard'],
      views: {
        register: { Component: '/components/admin/Register#Register', path: '/register', exact: true },
      },
    },
    dateFormat: 'd MMMM yyyy, HH:mm',
  },
  collections: [Articles, Pages, Categories, Tags, Authors, Media, Users, ArticleViews],
  globals: [Homepage, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db,
  sharp,
  plugins: [
    cloudStoragePlugin({
      enabled: blobsEnabled,
      collections: { media: { adapter: netlifyBlobsAdapter('media'), disableLocalStorage: true } },
    }),
    s3Storage({
      enabled: r2Enabled,
      collections: { media: true },
      bucket: process.env.R2_BUCKET || '',
      clientUploads: true,
      config: {
        endpoint: process.env.R2_ENDPOINT,
        region: 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
