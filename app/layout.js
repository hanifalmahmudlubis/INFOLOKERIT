import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import Navbar from '@/components/Navbar';
import BackToTop from '@/components/BackToTop';
import Footer from '@/components/Footer';
import { getHomeStats, getSyncStatus } from '@/lib/data';
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/constants';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  weight: ['600', '700'],
  display: 'swap',
});

const description = 'Remote and Indonesia-friendly IT jobs from trusted job boards, refreshed every 6 hours. No sign-up.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description,
    url: '/',
  },
  twitter: { card: 'summary', title: SITE_NAME, description },
  alternates: { canonical: '/' },
};

export const viewport = {
  themeColor: '#1A120A',
};

export default function RootLayout({ children }) {
  const status = getSyncStatus();
  return (
    <html lang="en" className={`${jakarta.variable} ${playfair.variable}`}>
      <body className="flex min-h-screen flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-100 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-semibold focus:text-accent focus:shadow-lg"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer stats={getHomeStats()} status={status} />
        <BackToTop />
      </body>
    </html>
  );
}
