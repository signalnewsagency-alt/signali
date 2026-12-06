/**
 * ძველი ბაზის (Netlify DB) მონაცემებს ახალ ბაზაში (Supabase) აკოპირებს.
 *
 * .env-ში უნდა იყოს (მნიშვნელობები ეკრანზე არ იბეჭდება):
 *   SOURCE_DB_URL  ძველი ბაზა (Netlify DB)
 *   TARGET_DB_URL  ახალი ბაზა (Supabase, Transaction pooler, პორტი 6543)
 *
 * ჯერ ახალ ბაზაში სტრუქტურა უნდა შეიქმნას: DATABASE_URL=$TARGET_DB_URL npx payload migrate
 * მერე: npx tsx scripts/copy-db.ts          (მხოლოდ ითვლის, არაფერს წერს)
 *        npx tsx scripts/copy-db.ts --write  (აკოპირებს)
 *
 * ძველ ბაზას მხოლოდ კითხულობს. ახალ ბაზაში ყველაფერი ერთ ტრანზაქციაშია:
 * თუ რამე ჩავარდა ან რიცხვები არ დაემთხვა, ახალ ბაზაში არაფერი იცვლება.
 */
import 'dotenv/config'
import pg from 'pg'

import { pgPool } from '../src/lib/dbPool'

const write = process.argv.includes('--write')
const source = process.env.SOURCE_DB_URL || ''
const target = process.env.TARGET_DB_URL || ''
if (!source.startsWith('postgres') || !target.startsWith('postgres')) {
  console.error('.env-ში SOURCE_DB_URL და TARGET_DB_URL უნდა იყოს (postgres://...)')
  process.exit(1)
}

// ყველა მნიშვნელობა ტექსტად იკითხება და ტექსტად იწერება: თარიღი, JSON, რიცხვი უცვლელად გადადის
const asText = { getTypeParser: () => (v: string) => v } as unknown as pg.CustomTypesConfig
const q = (name: string) => `"${name.replace(/"/g, '""')}"`

async function tables(c: pg.Client) {
  const r = await c.query(
    `select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1`,
  )
  return r.rows.map((x) => x.table_name as string)
}

async function columns(c: pg.Client, table: string) {
  const r = await c.query(
    `select column_name from information_schema.columns
     where table_schema = 'public' and table_name = $1 and is_generated = 'NEVER' order by ordinal_position`,
    [table],
  )
  return r.rows.map((x) => x.column_name as string)
}

async function counts(c: pg.Client, list: string[]) {
  const out = new Map<string, number>()
  for (const t of list) out.set(t, Number((await c.query(`select count(*) from public.${q(t)}`)).rows[0].count))
  return out
}

const src = new pg.Client({ ...pgPool(source), types: asText })
const dst = new pg.Client(pgPool(target))
await src.connect()
await dst.connect()

try {
  const srcTables = await tables(src)
  const dstTables = new Set(await tables(dst))
  const missing = srcTables.filter((t) => !dstTables.has(t))
  if (missing.length) {
    throw new Error(`ახალ ბაზაში ეს ცხრილები არ არის (ჯერ payload migrate): ${missing.join(', ')}`)
  }

  const srcCounts = await counts(src, srcTables)
  console.log('ძველ ბაზაში:')
  for (const [t, n] of srcCounts) console.log(`  ${t}: ${n}`)
  if (!write) {
    console.log('\nარაფერი ჩაწერილა. დასაკოპირებლად: npx tsx scripts/copy-db.ts --write')
    process.exit(0)
  }

  await dst.query('begin')
  // გარე გასაღებების შემოწმება კოპირებისას ითიშება (რიგს მნიშვნელობა აღარ აქვს), მხოლოდ ამ ტრანზაქციაში
  await dst.query('set local session_replication_role = replica')
  await dst.query(`truncate ${[...dstTables].map((t) => `public.${q(t)}`).join(', ')} restart identity cascade`)

  for (const t of srcTables) {
    const srcCols = await columns(src, t)
    const dstCols = new Set(await columns(dst, t))
    const cols = srcCols.filter((c) => dstCols.has(c))
    const { rows } = await src.query({ text: `select ${cols.map(q).join(', ')} from public.${q(t)}`, rowMode: 'array' })
    const batch = Math.max(1, Math.min(500, Math.floor(60000 / cols.length)))
    for (let i = 0; i < rows.length; i += batch) {
      const chunk = rows.slice(i, i + batch)
      const values = chunk.map((_, r) => `(${cols.map((_, c) => `$${r * cols.length + c + 1}`).join(', ')})`)
      await dst.query(`insert into public.${q(t)} (${cols.map(q).join(', ')}) values ${values.join(', ')}`, chunk.flat())
    }
  }

  // id-ების მთვლელი: ახალი ჩანაწერი არსებულის შემდეგ ნომერს მიიღებს
  const seqs = await dst.query(
    `select table_name, column_name from information_schema.columns
     where table_schema = 'public' and (column_default like 'nextval(%' or is_identity = 'YES')`,
  )
  for (const { table_name: t, column_name: c } of seqs.rows) {
    await dst.query(
      `select setval(pg_get_serial_sequence($1, $2), coalesce((select max(${q(c)}) from public.${q(t)}), 1),
              (select max(${q(c)}) from public.${q(t)}) is not null)`,
      [`public.${q(t)}`, c],
    )
  }

  // Supabase ცხრილებს საჯარო API-თიც ხსნის; RLS ამ გზას კეტავს (საიტი მფლობელის სახელით უკავშირდება და მას არ ეხება)
  for (const t of dstTables) await dst.query(`alter table public.${q(t)} enable row level security`)

  const dstCounts = await counts(dst, srcTables)
  const wrong = srcTables.filter((t) => srcCounts.get(t) !== dstCounts.get(t))
  if (wrong.length) throw new Error(`რიცხვები არ დაემთხვა: ${wrong.join(', ')}`)

  await dst.query('commit')
  console.log(`\nმზადაა: ${srcTables.length} ცხრილი დაკოპირდა, ყველა რიცხვი ემთხვევა.`)
} catch (e) {
  await dst.query('rollback').catch(() => {})
  console.error('\nშეცდომა, ახალ ბაზაში არაფერი შეცვლილა:', (e as Error).message)
  process.exitCode = 1
} finally {
  await src.end()
  await dst.end()
}
