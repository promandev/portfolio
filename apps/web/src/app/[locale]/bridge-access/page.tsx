import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { BridgeAccess } from '@/components/BridgeAccess';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Bridge');

  return { title: t('title'), robots: { index: false, follow: false } };
}

export default function BridgeAccessPage() {
  return <BridgeAccess />;
}
