import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  if (!base) return [];
  return ['en', 'fr'].map(lang => ({ url: new URL('/' + lang, base).href, alternates: { languages: { en: new URL('/en', base).href, fr: new URL('/fr', base).href } } }));
}
