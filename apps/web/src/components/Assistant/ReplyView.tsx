'use client';

import type { Period } from '@portfolio/db/types';
import { useLocale, useTranslations } from 'next-intl';
import type { IndexedProject, Reply } from '@/assistant/types';
import { formatPeriod } from '@/content/format';
import { getPathname, Link } from '@/i18n/navigation';
import { sectionIds } from '@/sections';
import { replyStyles } from './Assistant.styles';

const ProjectLinks = ({ projects }: { projects: IndexedProject[] }) => {
  const styles = replyStyles();

  return (
    <ul className={styles.list()}>
      {projects.map(({ slug, name }) => (
        <li key={slug}>
          <Link
            href={{ pathname: '/projects/[slug]', params: { slug } }}
            scroll={false}
            prefetch={false}
            className={styles.link()}
          >
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
};

export const ReplyView = ({ reply }: { reply: Reply }) => {
  const t = useTranslations('Assistant.reply');
  const projects = useTranslations('Projects');
  const locale = useLocale();
  const styles = replyStyles();
  const home = getPathname({ locale, href: '/' });
  const when = (period: Period) => formatPeriod(period, locale, projects('present'));

  const toSection = (section: keyof typeof sectionIds, label: string) => (
    <p>
      <a href={`${home}#${sectionIds[section]}`} className={styles.link()}>
        {label}
      </a>
    </p>
  );

  const content = () => {
    switch (reply.kind) {
      case 'help':
        return <p>{t('help')}</p>;
      case 'none':
        return <p>{t('none', { query: reply.query })}</p>;
      case 'availability':
        return <p>{t(reply.available ? 'available' : 'unavailable')}</p>;
      case 'contact':
        return (
          <>
            <p>{t('contact')}</p>
            {toSection('contact', t('toContact'))}
          </>
        );
      case 'stack':
        return (
          <>
            <p>{t('stack')}</p>
            <dl className={styles.list()}>
              {reply.groups.map(({ label, skills }) => (
                <div key={label}>
                  <dt className={styles.term()}>{label}</dt>
                  <dd className={styles.muted()}>{skills.join(', ')}</dd>
                </div>
              ))}
            </dl>
            {toSection('arsenal', t('toArsenal'))}
          </>
        );
      case 'experience':
        return (
          <>
            <p>{t('experience', { years: reply.years })}</p>
            <ul className={styles.list()}>
              {reply.employers.map(({ id, company, role, period }) => (
                <li key={id}>
                  <span className={styles.term()}>{company}</span>
                  <p className={styles.muted()}>{[role, when(period)].join(' · ')}</p>
                </li>
              ))}
            </ul>
            {toSection('serviceRecord', t('toRecord'))}
          </>
        );
      case 'projects':
        return (
          <>
            <p>{t('projects')}</p>
            <ProjectLinks projects={reply.projects} />
          </>
        );
      case 'search':
        return (
          <>
            <p>{t('search', { query: reply.query })}</p>
            <ProjectLinks projects={reply.projects} />
          </>
        );
      case 'project': {
        const { slug, name, summary, employer, period, technologies } = reply.project;
        return (
          <>
            <p className={styles.title()}>{name}</p>
            <p className={styles.muted()}>
              {[summary, employer ?? projects('personalRole'), when(period)]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <p>{technologies.join(', ')}</p>
            <p>
              <Link
                href={{ pathname: '/projects/[slug]', params: { slug } }}
                scroll={false}
                prefetch={false}
                className={styles.link()}
              >
                {t('open', { client: name })}
              </Link>
            </p>
          </>
        );
      }
      case 'technology':
        return (
          <>
            <p className={styles.title()}>{reply.names.join(' · ')}</p>
            {reply.projects.length > 0 && (
              <>
                <p>{t('usedIn')}</p>
                <ProjectLinks projects={reply.projects} />
              </>
            )}
            {reply.groups.length > 0 && (
              <p className={styles.muted()}>{t('listedIn', { groups: reply.groups.join(', ') })}</p>
            )}
          </>
        );
      case 'education':
        return (
          <>
            <p>{t('education')}</p>
            <ul className={styles.list()}>
              {reply.studies.map(({ title, place, period }) => (
                <li key={title}>
                  <span className={styles.term()}>{title}</span>
                  <p className={styles.muted()}>{[place, when(period)].join(' · ')}</p>
                </li>
              ))}
            </ul>
          </>
        );
      case 'languages':
        return (
          <>
            <p>{t('languages')}</p>
            <ul className={styles.list()}>
              {reply.languages.map(({ name, level }) => (
                <li key={name}>{[name, level].join(' · ')}</li>
              ))}
            </ul>
          </>
        );
    }
  };

  return <div className={styles.reply()}>{content()}</div>;
};
