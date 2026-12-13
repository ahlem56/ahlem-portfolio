import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import "../globals.css";
import { getSiteUrl } from "@/lib/site";


import SmoothScroll from "@/providers/smooth-scroll-provider";
import { HeroMotionProvider } from "@/providers/hero-motion-provider";

import { LanguageProvider } from "@/providers/language-provider";
import { CustomCursor } from "@/components/layout/custom-cursor";
import Navbar from "@/components/layout/navbar";
import { isValidLocale } from "@/lib/i18n";
import frenchTranslations from "@/contents/fr-interface-translations.json";
import { localizedMetadata } from "@/lib/site";
import { notFound, permanentRedirect } from "next/navigation";
import { getDictionary, getContents, getSharedData } from "@/lib/loaders";


const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (lang === "tr") permanentRedirect("/fr");
  const base = getSiteUrl();
  const { title, description } = localizedMetadata(lang);
  return {
    title, description,
    ...(base ? { metadataBase: base, alternates: { canonical: '/' + lang, languages: { en: '/en', fr: '/fr', 'x-default': '/en' } } } : {}),
    icons: {
      icon: [
        { url: '/favicon.ico?v=ab2', sizes: '16x16 32x32 48x48' },
        { url: '/icons/favicon-32.png?v=ab2', type: 'image/png', sizes: '32x32' },
        { url: '/icon.svg?v=ab2', type: 'image/svg+xml', sizes: 'any' },
      ],
      apple: [{ url: '/apple-icon.png?v=ab2', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: { title, description, type: 'website', locale: lang === 'fr' ? 'fr_FR' : 'en_US', alternateLocale: lang === 'fr' ? 'en_US' : 'fr_FR', siteName: 'Ahlem Bouchahoua', ...(base ? { url: '/' + lang, images: [{ url: '/social-preview.png', width: 1200, height: 630, alt: title }] } : {}) },
    twitter: { card: 'summary_large_image', title, description, ...(base ? { images: ['/social-preview.png'] } : {}) },
  };
}

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'fr' }];
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (lang === "tr") permanentRedirect("/fr");
  if (!isValidLocale(lang)) {
    notFound();
  }

  const [dictionary, contents, shared] = await Promise.all([
    getDictionary(lang),
    getContents(lang),
    getSharedData(),
  ]);

  return (
    <html lang={lang} className="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <body className={`${inter.variable} ${syne.variable} font-sans bg-background text-foreground antialiased`}>
        <LanguageProvider lang={lang} dictionary={dictionary} contents={contents} shared={shared} translations={lang === "fr" ? frenchTranslations : {}}>
            <CustomCursor />
            <SmoothScroll>
              <HeroMotionProvider>
                <Navbar />
                {children}
              </HeroMotionProvider>
            </SmoothScroll>

        </LanguageProvider>
        </body>
    </html>
  );
}
