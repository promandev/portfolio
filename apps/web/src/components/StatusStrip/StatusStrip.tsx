import { Talkback } from '@portfolio/shared-ui';
import { getLocale, getTranslations } from 'next-intl/server';
import { getSiteContent } from '@/server/content';

export const StatusStrip = async () => {
  const locale = await getLocale();
  const t = await getTranslations('Talkback');
  const { profile, headline, projects, languages } = await getSiteContent();
  const current = projects.find((project) => !project.period.end && project.employer);
  const technologies = headline[locale].split(' | ')[1]?.replaceAll(' · ', ', ') ?? '';

  return (
    <Talkback
      items={[
        ...(current
          ? [{ label: t('now'), value: `${current.employer ?? ''} · ${current.client[locale]}` }]
          : []),
        {
          label: t('experience'),
          value: `${t('years', { count: profile.yearsOfExperience })} · ${technologies}`,
        },
        {
          label: t('languages'),
          value: languages
            .map(({ name, level }) => `${name[locale]} · ${level[locale]}`)
            .join(' / '),
        },
      ]}
    />
  );
};
