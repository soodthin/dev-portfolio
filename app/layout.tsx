import type { Metadata, Viewport } from 'next';
import { Newsreader, Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google';
import { getAssetPath } from '@/lib/asset';
import { portfolioDataEn } from '@/data/portfolio-data';
import './globals.css';

const newsreader = Newsreader({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const SITE_URL = 'https://soodthin.github.io/dev-portfolio/';
const SITE_TITLE = 'Thai Do Thinh — Software Engineer & FinTech Automation';
const SITE_DESCRIPTION =
  'Portfolio of Thai Do Thinh. Specializing in FinTech automation, AI-driven reconciliation pipelines, and high-throughput backend systems with Java, Spring Boot, FastAPI, Django REST, React, and Next.js.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    'Thai Do Thinh',
    'Do Thinh Thai',
    'Software Engineer',
    'FinTech Automation',
    'Spring Boot',
    'FastAPI',
    'Django REST Framework',
    'Next.js',
    'React',
    'Vietnam Developer',
  ],
  authors: [{ name: 'Thai Do Thinh', url: 'https://github.com/soodthin' }],
  alternates: {
    canonical: './',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['vi_VN'],
    url: './',
    siteName: 'Thai Do Thinh — Portfolio',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    // TODO: Replace with a dedicated 1200x630 PNG/WebP OG banner when available.
    images: [
      {
        url: 'images/hero-banner-poster.webp',
        width: 2560,
        height: 1440,
        alt: 'Thai Do Thinh — Software Engineer & FinTech Automation Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['images/hero-banner-poster.webp'],
  },
  icons: {
    icon: [{ url: getAssetPath('/icon.svg'), type: 'image/svg+xml' }],
    shortcut: [getAssetPath('/icon.svg')],
  },
  manifest: getAssetPath('/manifest.webmanifest'),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#03060C',
  colorScheme: 'dark',
};

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: portfolioDataEn.profile.name,
  jobTitle: portfolioDataEn.profile.title,
  url: SITE_URL,
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'Ho Chi Minh City Open University',
  },
  sameAs: portfolioDataEn.socials
    .filter((social) => social.url.startsWith('https://'))
    .map((social) => social.url),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark min-h-full ${newsreader.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-[100dvh] antialiased bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--accent-deep)] selection:text-[var(--accent-cta-text)] font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
      </body>
    </html>
  );
}
