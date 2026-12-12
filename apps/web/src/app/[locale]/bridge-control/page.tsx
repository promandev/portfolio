import { HudFrame, Legend, Text } from '@portfolio/shared-ui';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { bridgeStyles } from '@/components/BridgeAccess';
import { SignOut } from '@/components/SignOut';
import { requireAdmin } from '@/server/auth/dal';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Bridge');

  return { title: t('panelTitle'), robots: { index: false, follow: false } };
}

const Panel = async () => {
  const admin = await requireAdmin();
  const t = await getTranslations('Bridge');
  const styles = bridgeStyles();

  return (
    <HudFrame aria-labelledby="panel-title" className={styles.plate()}>
      <Legend as="h2" id="panel-title">
        {t('panelTitle')}
      </Legend>
      <div className={styles.body()}>
        <Text>{t('signedInAs', { email: admin.email })}</Text>
        <Text>{t('panelEmpty')}</Text>
        <SignOut />
      </div>
    </HudFrame>
  );
};

export default function BridgeControlPage() {
  return (
    <Suspense>
      <Panel />
    </Suspense>
  );
}
