import { ImageResponse } from 'next/og';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// The card shown when the site is shared: name, role and stack, with no photo.
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const requested = (await params).locale;
  const locale = routing.locales.find((known) => known === requested) ?? routing.defaultLocale;
  const { profile, headline } = await getSiteContent();
  const [role, stack] = headline[locale].split(' | ');

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
        background: '#05080d',
        border: '24px solid #0d1520',
        color: '#eaf0f4',
      }}
    >
      <div style={{ fontSize: 84, fontWeight: 700, textTransform: 'uppercase' }}>
        {profile.name}
      </div>
      <div style={{ fontSize: 44, color: '#00f0ff', marginTop: 24 }}>{role}</div>
      <div style={{ fontSize: 30, color: '#a9b8c6', marginTop: 24 }}>{stack}</div>
    </div>,
    size,
  );
}
