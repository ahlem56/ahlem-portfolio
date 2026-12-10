import type { Metadata } from "next";
import { getSiteUrl, siteTitle, siteDescription } from "@/lib/site";
import { Inter, Syne } from "next/font/google";
import "../globals.css";
import SmoothScroll from "@/providers/smooth-scroll-provider";
import { HeroMotionProvider } from "@/providers/hero-motion-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { LanguageProvider } from "@/providers/language-provider";
import { CustomCursor } from "@/components/layout/custom-cursor";
import Navbar from "@/components/layout/navbar";
import { isValidLocale } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { getDictionary, getContents, getSharedData } from "@/lib/loaders";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const base = getSiteUrl();
  return {
    title: siteTitle, description: siteDescription,
    ...(base ? { metadataBase: base, alternates: { canonical: '/' + lang, languages: { en: '/en', tr: '/tr', 'x-default': '/en' } } } : {}),
    icons: {
      icon: [
        { url: '/favicon.ico?v=ab2', sizes: '16x16 32x32 48x48' },
        { url: '/icons/favicon-32.png?v=ab2', type: 'image/png', sizes: '32x32' },
        { url: '/icon.svg?v=ab2', type: 'image/svg+xml', sizes: 'any' },
      ],
      apple: [{ url: '/apple-icon.png?v=ab2', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: { title: siteTitle, description: siteDescription, type: 'website', locale: lang === 'tr' ? 'tr_TR' : 'en_US', alternateLocale: lang === 'tr' ? 'en_US' : 'tr_TR', siteName: 'Ahlem Bouchahoua', ...(base ? { url: '/' + lang, images: [{ url: '/social-preview.png', width: 1200, height: 630, alt: siteTitle }] } : {}) },
    twitter: { card: 'summary_large_image', title: siteTitle, description: siteDescription, ...(base ? { images: ['/social-preview.png'] } : {}) },
  };
}

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'tr' }];
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  if (!isValidLocale(lang)) {
    notFound();
  }

  const [dictionary, contents, shared] = await Promise.all([
    getDictionary(lang),
    getContents(lang),
    getSharedData(),
  ]);

  return (
    <html lang={lang} suppressHydrationWarning>
      <body className={`${inter.variable} ${syne.variable} font-sans bg-background text-foreground antialiased`}>
        <LanguageProvider lang={lang} dictionary={dictionary} contents={contents} shared={shared}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
          >
            <CustomCursor />
            <SmoothScroll>
              <HeroMotionProvider>
                <Navbar />
                {children}
              </HeroMotionProvider>
            </SmoothScroll>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
