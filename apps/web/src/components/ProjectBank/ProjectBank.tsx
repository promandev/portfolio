import { HudFrame, Legend, SectorCard } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { formatPeriod, sectorNumber } from '@/content/format';
import Link from 'next/link';
import { projectPath } from '@/i18n/navigation';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { projectBankStyles } from './ProjectBank.styles';

export const ProjectBank = async () => {
  const locale = await getLocale();
  const sections = await getTranslations('Sections');
  const t = await getTranslations('Projects');
  const { projects } = await getSiteContent();
  const styles = projectBankStyles();
  const titleId = `${sectionIds.projects}-title`;

  return (
    <HudFrame
      id={sectionIds.projects}
      aria-labelledby={titleId}
      material="glass"
      className={styles.plate()}
    >
      <Legend scramble id={titleId}>
        {sections('projects')}
      </Legend>
      <ol className={styles.grid()}>
        {projects.map((project, index) => (
          <li key={project.slug}>
            <SectorCard
              as={Link}
              href={projectPath(locale, project.slug)}
              scroll={false}
              prefetch={false}
              name={project.client[locale]}
              detail={[
                // Only a project with no employer is a personal one.
                project.role?.[locale] ?? (project.employer ? null : t('personalRole')),
                project.employer ?? t('personalEmployer'),
              ]
                .filter(Boolean)
                .join(' · ')}
              period={formatPeriod(project.period, locale, t('present'))}
              number={sectorNumber(index)}
              lit={index === 0}
            />
          </li>
        ))}
      </ol>
    </HudFrame>
  );
};
