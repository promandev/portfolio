import { BootSequence, SkipLink } from '@portfolio/shared-ui';
import type { Metadata, Viewport } from 'next';
import { Barlow, JetBrains_Mono, Rajdhani } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { Analytics } from '@/components/Analytics';
import { Assistant } from '@/components/Assistant';
import { PageBackdrop } from '@/components/Backdrop';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SecretAccess } from '@/components/SecretAccess';
import { sentences } from '@/content/format';
import { routing } from '@/i18n/routing';
import { navigationOrder } from '@/sections';
import { getSiteContent } from '@/server/content';
import { siteUrl } from '@/site';
import '../globals.css';
import { layoutStyles } from './layout.styles';

const rajdhani = Rajdhani({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-rajdhani',
});
const barlow = Barlow({ subsets: ['latin'], weight: ['400', '600'], variable: '--font-barlow' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });

export const viewport: Viewport = { themeColor: '#05080d', colorScheme: 'dark' };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { profile, headline, summary } = await getSiteContent();

  return {
    metadataBase: new URL(siteUrl),
    title: `${profile.name} · ${headline[locale].split(' | ')[0] ?? ''}`,
    description: sentences(summary[locale], 1)[0],
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(routing.locales.map((other) => [other, `/${other}`])),
    },
  };
}

export default async function LocaleLayout({ children, panel }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const t = await getTranslations('Layout');
  const boot = await getTranslations('Boot');
  const navigation = await getTranslations('Navigation');
  const styles = layoutStyles();

  return (
    <html
      lang={locale}
      className={`${rajdhani.variable} ${barlow.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <NextIntlClientProvider>
          <BootSequence
            title={boot('title')}
            onlineLabel={boot('online')}
            skipLabel={boot('skip')}
            systems={navigationOrder.map((key) => ({ key, label: navigation(key) }))}
          />
          <SkipLink>{t('skipToContent')}</SkipLink>
          <div className={styles.shell()}>
            <Header />
            <main id="content" tabIndex={-1} className={styles.main()}>
              <Suspense>
                <PageBackdrop />
              </Suspense>
              {children}
            </main>
            <Footer />
          </div>
          {panel}
          <SecretAccess />
          <Suspense>
            <Assistant />
          </Suspense>
        </NextIntlClientProvider>
        {/* Its script only exists on Vercel. */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
