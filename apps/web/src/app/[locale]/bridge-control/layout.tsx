import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Bridge');

  return { title: t('panelTitle'), robots: { index: false, follow: false } };
}

export default function BridgeControlLayout({ children }: LayoutProps<'/[locale]/bridge-control'>) {
  return children;
}
