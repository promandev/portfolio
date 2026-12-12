import { countUnreadMessages } from '@portfolio/db';
import { Text } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { AdminPage, AdminPlate } from '@/components/Cms/AdminPage';
import { requireAdmin } from '@/server/auth/dal';
import { getDatabase } from '@/server/database';

const Overview = async () => {
  const admin = await requireAdmin();
  const t = await getTranslations('Cms');
  const unread = await countUnreadMessages(getDatabase());

  return (
    <AdminPlate title={t('panelTitle')}>
      <Text>{t('signedInAs', { email: admin.email })}</Text>
      <Text>{t('unreadCount', { count: unread })}</Text>
      <Text>{t('overview')}</Text>
    </AdminPlate>
  );
};

export default function BridgeControlPage() {
  return (
    <AdminPage>
      <Overview />
    </AdminPage>
  );
}
