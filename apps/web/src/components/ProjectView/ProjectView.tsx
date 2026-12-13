import { Blueprint, buttonStyles, SectorCard } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { stackLayers } from '@portfolio/db';
import { withEmphasis } from '@/content/emphasis';
import { formatPeriod, sectorNumber } from '@/content/format';
import Link from 'next/link';
import { getPathname, projectPath } from '@/i18n/navigation';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { projectViewStyles } from './ProjectView.styles';
import type { ProjectViewProps } from './ProjectView.types';

// The sector bank beside the blueprint of one project, as a page or over the home page.
export const ProjectView = async ({ slug, headingLevel, actions, inDialog }: ProjectViewProps) => {
  const locale = await getLocale();
  const t = await getTranslations('Projects');
  const layers = await getTranslations('Layers');
  const sections = await getTranslations('Sections');
  const { projects, employers } = await getSiteContent();

  const index = projects.findIndex((candidate) => candidate.slug === slug);
  const project = projects[index];
  if (!project) return null;

  const styles = projectViewStyles();
  const present = t('present');
  const note = employers.find(({ id }) => id === project.employerId)?.note;
  const home = getPathname({ locale, href: '/' });

  return (
    <div className={styles.view()}>
      <Blueprint
        titleId={`blueprint-${project.slug}`}
        headingLevel={headingLevel}
        title={project.client[locale]}
        subtitle={[
          project.subtitle?.[locale] ?? project.role?.[locale],
          project.employer ?? t('personalRole'),
          formatPeriod(project.period, locale, present),
        ]
          .filter(Boolean)
          .join(' · ')}
        code={t('code', { number: sectorNumber(index) })}
        actions={
          <>
            {project.demoUrl && (
              <a href={project.demoUrl} rel="noopener" className={buttonStyles()}>
                {t('demo')}
              </a>
            )}
            {project.repositoryUrl && (
              <a href={project.repositoryUrl} rel="noopener" className={buttonStyles()}>
                {t('repository')}
              </a>
            )}
            {actions ?? (
              <a href={`${home}#${sectionIds.projects}`} className={buttonStyles()}>
                {t('back')}
              </a>
            )}
          </>
        }
        missionLabel={t('mission')}
        mission={project.bullets.map((bullet) => ({
          key: bullet.sourceRef,
          content: withEmphasis(bullet.text[locale]),
        }))}
        layersLabel={t('layers')}
        layers={stackLayers.flatMap((layer) => {
          const technologies = project.stack
            .filter((item) => item.layer === layer)
            .map(({ name }) => name[locale]);
          return technologies.length ? [{ name: layers(layer), technologies }] : [];
        })}
      >
        {note && (
          <p className={styles.note()}>
            <strong>{t('note')}:</strong> {note[locale]}
          </p>
        )}
      </Blueprint>
      <nav aria-label={sections('projects')} className={styles.bank()}>
        <ol className={styles.list()}>
          {projects.map((other, position) => (
            <li key={other.slug}>
              <SectorCard
                {...(inDialog
                  ? {
                      as: Link,
                      href: projectPath(locale, other.slug),
                      replace: true,
                      scroll: false,
                    }
                  : { href: projectPath(locale, other.slug) })}
                compact
                name={other.client[locale]}
                period={`${sectorNumber(position)} · ${formatPeriod(other.period, locale, present)}`}
                lit={other.slug === slug}
                aria-current={other.slug === slug ? 'page' : undefined}
              />
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
};
