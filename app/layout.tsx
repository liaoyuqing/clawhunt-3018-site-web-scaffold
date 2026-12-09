import type { Metadata, Viewport } from 'next';
import './globals.css';
import { inter, notoSansSc } from './fonts';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE_LOCALE, SITE_NAME, SITE_TAGLINE } from '@/lib/env';

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: '%s · ' + SITE_NAME,
  },
  description: SITE_TAGLINE,
  applicationName: SITE_NAME,
  robots: { index: true, follow: true },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#14532d',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={SITE_LOCALE} className={inter.variable + ' ' + notoSansSc.variable}>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
