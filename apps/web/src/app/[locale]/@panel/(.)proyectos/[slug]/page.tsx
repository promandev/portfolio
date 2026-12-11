import { getTranslations } from 'next-intl/server';
import { CloseButton, ProjectDialog } from '@/components/ProjectDialog';
import { ProjectView } from '@/components/ProjectView';
import { getSiteContent } from '@/server/content';

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map(({ slug }) => ({ slug }));
}

// Followed from within the site, a project opens over the page the visitor was reading.
export default async function ProjectPanel({ params }: PageProps<'/[locale]/proyectos/[slug]'>) {
  const { slug } = await params;
  const t = await getTranslations('Projects');

  return (
    <ProjectDialog titleId={`blueprint-${slug}`}>
      <ProjectView
        slug={slug}
        headingLevel="h2"
        inDialog
        actions={<CloseButton label={t('close')} />}
      />
    </ProjectDialog>
  );
}
