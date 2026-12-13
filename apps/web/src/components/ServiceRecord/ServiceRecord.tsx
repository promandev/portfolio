import { HudFrame, Legend, ServiceEntry, Text } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { formatPeriod } from '@/content/format';
import { sectionIds } from '@/sections';
import { getSiteContent } from '@/server/content';
import { serviceRecordStyles } from './ServiceRecord.styles';

export const ServiceRecord = async () => {
  const locale = await getLocale();
  const sections = await getTranslations('Sections');
  const t = await getTranslations('Projects');
  const { profile, employers, education, languages } = await getSiteContent();
  const styles = serviceRecordStyles();
  const titleId = `${sectionIds.serviceRecord}-title`;
  const present = t('present');

  return (
    <div id={sectionIds.serviceRecord} className={styles.section()}>
      <HudFrame aria-labelledby={titleId}>
        <Legend scramble id={titleId}>
          {sections('serviceRecord')}
        </Legend>
        <ol className={styles.entries()}>
          {employers.map((employer) => (
            <ServiceEntry
              key={employer.id}
              company={employer.company}
              jobTitle={employer.role[locale]}
              location={employer.location[locale]}
              period={formatPeriod(employer.period, locale, present)}
              current={!employer.period.end}
              projects={employer.projects.map((project) => ({
                client: project.client[locale],
                role: project.role?.[locale],
                period: formatPeriod(project.period, locale, present),
              }))}
              note={employer.note ? { label: t('note'), text: employer.note[locale] } : undefined}
            />
          ))}
        </ol>
      </HudFrame>
      <div className={styles.aside()}>
        <HudFrame aria-labelledby="education-title">
          <Legend scramble id="education-title">
            {sections('education')}
          </Legend>
          <ul className={styles.studies()}>
            {education.map((study) => (
              <li key={study.id}>
                <h3 className={styles.studyTitle()}>{study.title[locale]}</h3>
                <Text variant="meta">
                  {[study.place, formatPeriod(study.period, locale, present)].join(' · ')}
                </Text>
              </li>
            ))}
          </ul>
        </HudFrame>
        <HudFrame aria-labelledby="languages-title">
          <Legend scramble id="languages-title">
            {sections('languages')}
          </Legend>
          <ul className={styles.languages()}>
            {languages.map(({ id, name, level }) => (
              <li key={id} className={styles.language()}>
                {[name[locale], level[locale]].join(' · ')}
              </li>
            ))}
          </ul>
        </HudFrame>
        <HudFrame aria-labelledby="previous-title">
          <Legend scramble id="previous-title">
            {profile.previousExperienceLabel[locale]}
          </Legend>
          <Text className={styles.previous()}>{profile.previousExperienceText[locale]}</Text>
        </HudFrame>
      </div>
    </div>
  );
};
