import type { Metadata, Viewport } from 'next';
import { Hepta_Slab, JetBrains_Mono, Schibsted_Grotesk } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { Navbar } from '@/components/layout/Navbar';
import { OfflineSync } from '@/components/offline/OfflineSync';
import { PageSlot } from '@/components/layout/PageSlot';
import { TooltipProvider } from '@/components/ui/tooltip';
import { UserSync } from '@/components/auth/UserSync';
import { JsonLd } from '@/components/seo/JsonLd';
import { SITE_NAME } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const siteUrl = SITE_URL;

const description =
  'Free chess lessons, puzzles from real games, guides for beginners and a computer opponent at your level.';

// Slab feet for headings (they stand like pieces do), a plain grotesque for reading.
const display = Hepta_Slab({
  subsets: ['latin'],
  variable: '--font-display',
});

const body = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-body',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

// Site-wide defaults only. Canonical, Open Graph and Twitter tags are set per page
// with `pageMetadata`: set here, they would claim every page is the home page.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  description,
  applicationName: SITE_NAME,
  category: 'education',
  robots: {
    index: true,
    follow: true,
    // Let results show the whole answer and a large picture.
    'max-snippet': -1,
    'max-image-preview': 'large',
    'max-video-preview': -1,
  },
  appleWebApp: { capable: true, title: 'Chess', statusBarStyle: 'default' },
  formatDetection: { telephone: false },
  // Paste the codes from Google Search Console and Bing Webmaster Tools into these
  // environment variables to prove the site is yours.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    ...(process.env.BING_SITE_VERIFICATION && {
      other: { 'msvalidate.01': process.env.BING_SITE_VERIFICATION },
    }),
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f8fd' },
    { media: '(prefers-color-scheme: dark)', color: '#0b1023' },
  ],
};

// The site and its publisher, which every page's structured data refers back to.
const siteGraph = [
  {
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: `${siteUrl}/`,
    name: SITE_NAME,
    description,
    inLanguage: 'en',
    publisher: { '@id': `${siteUrl}/#organization` },
  },
  {
    '@type': 'Organization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    url: `${siteUrl}/`,
    logo: { '@type': 'ImageObject', url: `${siteUrl}/icons/icon-512.png`, width: 512, height: 512 },
  },
  {
    '@type': 'WebApplication',
    '@id': `${siteUrl}/#webapp`,
    name: SITE_NAME,
    url: `${siteUrl}/`,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
    description,
    inLanguage: 'en',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    featureList: [
      'Interactive chess lessons',
      'Play against the computer from beginner level to Stockfish at 2500',
      'Puzzles from real games with spaced repetition',
      'Move-by-move game review with accuracy',
      'Annotated famous games',
    ],
    publisher: { '@id': `${siteUrl}/#organization` },
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
        <div className="relative min-h-screen flex flex-col">
          {/* Keyboard/screen-reader users can jump past the nav (WCAG 2.4.1).
              Hidden until focused, then shown as a floating chip. */}
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <PageSlot>{children}</PageSlot>
          </main>
        </div>
        {clerkEnabled && <UserSync />}
        <OfflineSync />
      </TooltipProvider>
    </ThemeProvider>
  );

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${display.variable} ${body.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <JsonLd graph={siteGraph} />
        {clerkEnabled ? <ClerkProvider>{content}</ClerkProvider> : content}
      </body>
    </html>
  );
}
