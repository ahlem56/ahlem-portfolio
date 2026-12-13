export const siteTitle = "Ahlem Bouchahoua | AI & Software Engineer";
export const siteDescription = "AI & Software Engineer specializing in Generative AI, Machine Learning, NLP, and intelligent full-stack applications. Explore my projects, technical expertise, and engineering journey.";
// No guessed domain: absolute metadata is enabled once a production origin exists.
export function getSiteUrl(): URL | undefined {
  const value = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined);
  if (!value) return new URL('https://ahlem-portfolio-nine.vercel.app');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query or fragment.');
  return url;
}

export function localizedMetadata(locale: string) { return locale === 'fr' ? { title: 'Ahlem Bouchahoua | Ingénieure en IA et génie logiciel', description: 'Ingénieure en intelligence artificielle et génie logiciel, spécialisée en IA générative, machine learning, NLP et développement full-stack. Découvrez mes projets, mes compétences techniques et mon parcours.' } : { title: siteTitle, description: siteDescription }; }
