import type { MetadataRoute } from 'next'

// Google-მა ადმინ პანელი და API არ უნდა დაინდექსოს
export default function robots(): MetadataRoute.Robots {
  const site = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/next/', '/dzebna'] },
    host: site,
  }
}
