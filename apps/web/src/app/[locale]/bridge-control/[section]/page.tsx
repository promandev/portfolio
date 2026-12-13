import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { abilities, isSectionKey } from '@/cms/sections';
import { AdminPage, AdminPlate } from '@/components/Cms/AdminPage';
import { cmsStyles } from '@/components/Cms/Cms.styles';
import { EntryForm } from '@/components/Cms/EntryForm';
import { EntryList } from '@/components/Cms/EntryList';
import { Link } from '@/i18n/navigation';
import { requireAdmin } from '@/server/auth/dal';
import { registry } from '@/server/cms/registry';
import { getDatabase } from '@/server/database';

type Params = PageProps<'/[locale]/bridge-control/[section]'>['params'];

const Section = async ({ params }: { params: Params }) => {
  await requireAdmin();
  const { section } = await params;
  if (!isSectionKey(section)) notFound();
  const t = await getTranslations('Cms');
  const title = t(`sections.${section}`);

  // The profile is one of its kind: its form is the page.
  if (section === 'profile') {
    const values = await registry.profile.read(getDatabase(), '1');
    if (!values) notFound();
    return (
      <AdminPlate title={title}>
        <EntryForm section={section} id="1" values={values} employers={[]} />
      </AdminPlate>
    );
  }

  const { many, arrange } = abilities[section];
  return (
    <AdminPlate title={title}>
      {many && (
        <Link
          href={{ pathname: '/bridge-control/[section]/[id]', params: { section, id: 'new' } }}
          className={cmsStyles().link()}
        >
          {t('new')}
        </Link>
      )}
      <EntryList
        section={section}
        entries={await registry[section].list(getDatabase())}
        arrange={arrange}
      />
    </AdminPlate>
  );
};

export default function SectionPage({ params }: PageProps<'/[locale]/bridge-control/[section]'>) {
  return (
    <AdminPage>
      <Section params={params} />
    </AdminPage>
  );
}
