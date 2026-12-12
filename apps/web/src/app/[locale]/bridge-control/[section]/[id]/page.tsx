import { notFound } from 'next/navigation';
import { getLocale, getTranslations } from 'next-intl/server';
import { forms } from '@/cms/fields';
import { abilities, isSectionKey } from '@/cms/sections';
import { AdminPage, AdminPlate } from '@/components/Cms/AdminPage';
import { EntryForm } from '@/components/Cms/EntryForm';
import { requireAdmin } from '@/server/auth/dal';
import { registry } from '@/server/cms/registry';
import { getDatabase } from '@/server/database';

type Params = PageProps<'/[locale]/bridge-control/[section]/[id]'>['params'];

const Entry = async ({ params }: { params: Params }) => {
  await requireAdmin();
  const { section, id } = await params;
  if (!isSectionKey(section) || section === 'profile') notFound();
  const creating = id === 'new';
  if (creating && !abilities[section].many) notFound();

  const t = await getTranslations('Cms');
  const locale = await getLocale();
  const database = getDatabase();
  const values = creating ? forms[section].empty() : await registry[section].read(database, id);
  if (!values) notFound();

  const employers =
    section === 'projects'
      ? (await registry.employers.list(database)).map((employer) => ({
          value: employer.id,
          label: locale === 'es' ? employer.titleEs : employer.title,
        }))
      : [];

  return (
    <AdminPlate
      title={t('heading', {
        section: t(`sections.${section}`),
        action: creating ? t('new') : t('edit'),
      })}
    >
      <EntryForm
        section={section}
        id={creating ? null : id}
        values={values}
        employers={employers}
      />
    </AdminPlate>
  );
};

export default function EntryPage({
  params,
}: PageProps<'/[locale]/bridge-control/[section]/[id]'>) {
  return (
    <AdminPage>
      <Entry params={params} />
    </AdminPage>
  );
}
