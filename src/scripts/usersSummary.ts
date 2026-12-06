/**
 * build-ის ლოგში ბეჭდავს ანგარიშების სიას (ელფოსტა ნაწილობრივ დაფარულია):
 * ვინ როდის დარეგისტრირდა და რა როლი აქვს. ლოგს მხოლოდ Netlify-ის გუნდი ხედავს.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const mask = (email: string) => {
  const [name, domain] = email.split('@')
  return `${name.slice(0, 2)}***@${domain ?? ''}`
}

const payload = await getPayload({ config })
const { docs } = await payload.find({
  collection: 'users',
  overrideAccess: true,
  sort: 'createdAt',
  limit: 100,
  depth: 0,
})
console.log(`[users] ანგარიშები: ${docs.length}`)
docs.forEach((u, i) => console.log(`[users] ${i + 1}. ${mask(u.email)} · ${u.role} · ${u.createdAt}`))
process.exit(0)
