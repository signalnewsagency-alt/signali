// Netlify-ზე build-მდე ამოწმებს, მიერთებულია თუ არა Postgres ბაზა.
// მნიშვნელობებს არ ბეჭდავს: მხოლოდ ცვლადების სახელებს.
const url = process.env.DATABASE_URL || process.env.NETLIFY_DB_URL || process.env.NETLIFY_DATABASE_URL || ''
const names = Object.keys(process.env).filter((k) => /DB|DATABASE|PG|NEON/i.test(k)).sort()
console.log('[check-db] ბაზის ცვლადები:', names.join(', ') || '(არცერთი)')
if (!url.startsWith('postgres')) {
  console.error('[check-db] Postgres ბაზა არ არის მიერთებული (NETLIFY_DB_URL / DATABASE_URL ცარიელია).')
  process.exit(1)
}
console.log('[check-db] Postgres ბაზა ნაპოვნია')
