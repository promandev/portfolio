import type { Locale } from '@portfolio/i18n';
import { getSiteContent } from '@/server/content';
import { siteUrl } from '@/site';

// Structured data for search engines. It carries no email or phone on purpose.
export const PersonData = async ({ locale }: { locale: Locale }) => {
  const { profile, headline } = await getSiteContent();
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.name,
    jobTitle: headline[locale].split(' | ')[0],
    url: new URL(`/${locale}`, siteUrl).href,
    address: profile.location[locale],
    sameAs: [profile.linkedinUrl, profile.githubUrl],
  };
  // Escaped so that no value can close the script element.
  const json = JSON.stringify(person).replaceAll('<', '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
};
