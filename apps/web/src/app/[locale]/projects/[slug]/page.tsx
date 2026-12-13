import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { ProjectView } from '@/components/ProjectView';
import { withoutEmphasis } from '@/content/emphasis';
import { alternatesOf, projectPath } from '@/i18n/navigation';
import { getSiteContent } from '@/server/content';
import { projectPageStyles } from './page.styles';

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/projects/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const { profile, projects } = await getSiteContent();
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) return {};

  return {
    title: `${project.client[locale]} · ${profile.name}`,
    description: withoutEmphasis(project.bullets[0]?.text[locale] ?? ''),
    alternates: alternatesOf(locale, (target) => projectPath(target, slug)),
  };
}

export default async function ProjectPage({ params }: PageProps<'/[locale]/projects/[slug]'>) {
  const { slug } = await params;
  const { projects } = await getSiteContent();
  if (!projects.some((project) => project.slug === slug)) notFound();

  return (
    <div className={projectPageStyles()}>
      <ProjectView slug={slug} headingLevel="h1" />
    </div>
  );
}
