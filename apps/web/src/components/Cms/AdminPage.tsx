import { HudFrame, Legend } from '@portfolio/shared-ui';
import { getTranslations } from 'next-intl/server';
import { Suspense, type ReactNode } from 'react';
import { sectionKeys } from '@/cms/sections';
import { Link } from '@/i18n/navigation';
import { requireAdmin } from '@/server/auth/dal';
import { SignOut } from '../SignOut';
import { cmsStyles } from './Cms.styles';

type AdminPageProps = { children: ReactNode };

// What a page of the panel shows is only rendered once the admin has been checked.
const Guarded = async ({ children }: AdminPageProps) => {
  await requireAdmin();
  const t = await getTranslations('Cms');
  const styles = cmsStyles();
  const links = [
    { key: 'home', href: '/bridge-control' as const, label: t('home') },
    ...sectionKeys.map((key) => ({
      key,
      href: { pathname: '/bridge-control/[section]' as const, params: { section: key } },
      label: t(`sections.${key}`),
    })),
    { key: 'messages', href: '/bridge-control/messages' as const, label: t('messages') },
  ];

  return (
    <div className={styles.page()}>
      <nav aria-label={t('navigation')} className={styles.nav()}>
        {links.map(({ key, href, label }) => (
          <Link key={key} href={href} prefetch={false} className={styles.navLink()}>
            {label}
          </Link>
        ))}
      </nav>
      {children}
      <SignOut />
    </div>
  );
};

export const AdminPage = ({ children }: AdminPageProps) => (
  <Suspense>
    <Guarded>{children}</Guarded>
  </Suspense>
);

export const AdminPlate = ({ title, children }: { title: string; children: ReactNode }) => {
  const styles = cmsStyles();

  return (
    <HudFrame aria-labelledby="panel-title" className={styles.plate()}>
      <Legend as="h1" id="panel-title">
        {title}
      </Legend>
      <div className={styles.body()}>{children}</div>
    </HudFrame>
  );
};
