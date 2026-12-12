import { listContactMessages } from '@portfolio/db';
import { getLocale, getTranslations } from 'next-intl/server';
import { AdminPage, AdminPlate } from '@/components/Cms/AdminPage';
import { MessageList } from '@/components/Cms/MessageList';
import { requireAdmin } from '@/server/auth/dal';
import { getDatabase } from '@/server/database';

const Inbox = async () => {
  await requireAdmin();
  const t = await getTranslations('Cms');
  const locale = await getLocale();
  const rows = await listContactMessages(getDatabase());
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Madrid',
  });

  return (
    <AdminPlate title={t('messages')}>
      <MessageList
        messages={rows.map(({ id, name, email, message, createdAt, readAt }) => ({
          id,
          name,
          email,
          message,
          received: date.format(createdAt),
          read: readAt !== null,
        }))}
      />
    </AdminPlate>
  );
};

export default function MessagesPage() {
  return (
    <AdminPage>
      <Inbox />
    </AdminPage>
  );
}
