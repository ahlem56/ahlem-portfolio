export const siteTitle = "Ahlem Bouchahoua | AI & Software Engineer";
export const siteDescription = "AI & Software Engineer specializing in Generative AI, Machine Learning, NLP, and intelligent full-stack applications. Explore my projects, technical expertise, and engineering journey.";
// No guessed domain: absolute metadata is enabled once a production origin exists.
export function getSiteUrl(): URL | undefined {
  const value = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined);
  if (!value) return undefined;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment.');
  return url;
}
