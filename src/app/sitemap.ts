import type { MetadataRoute } from 'next'
import { getSlugs } from '../lib/content'
import { SITE } from '../content/agenda'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getSlugs()
  return [
    { url: SITE.url, priority: 1 },
    { url: `${SITE.url}/agenda`, priority: 0.9 },
    { url: `${SITE.url}/aniversarios`, priority: 0.8 },
    ...slugs.map((s) => ({ url: `${SITE.url}/agenda/${s}`, priority: 0.8 })),
  ]
}
