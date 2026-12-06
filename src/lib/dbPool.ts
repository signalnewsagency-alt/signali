import type { PoolConfig } from 'pg'

import { SUPABASE_CA } from './supabaseCa'

/**
 * Postgres-თან კავშირის პარამეტრები.
 * Supabase: კავშირი დაშიფრულია და სერვერის სერტიფიკატი მოწმდება Supabase-ის საკუთარი
 * root სერტიფიკატით (src/lib/supabaseCa.ts), რომელიც Node.js-ს თავისით არ იცნობს.
 * Netlify-ის ფუნქციები ხანმოკლეა, ამიტომ თითო ფუნქცია ცოტა კავშირს ხსნის და მალე ხურავს.
 */
export function pgPool(url: string): PoolConfig {
  const isSupabase = /supabase\.(com|co)\b/.test(url)
  if (!isSupabase) return { connectionString: url }

  // sslmode მისამართში ქვემოთ მითითებულ ssl პარამეტრს გადაფარავდა, ამიტომ ვაშორებთ
  const u = new URL(url)
  u.searchParams.delete('sslmode')
  return {
    connectionString: u.toString(),
    ssl: SUPABASE_CA ? { ca: SUPABASE_CA, rejectUnauthorized: true } : { rejectUnauthorized: true },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  }
}
