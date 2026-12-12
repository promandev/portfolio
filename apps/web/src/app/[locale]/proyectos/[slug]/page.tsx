import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLocale } from 'next-intl/server';
import { Backdrop } from '@/components/Backdrop';
import { ProjectView } from '@/components/ProjectView';
import { withoutEmphasis } from '@/content/emphasis';
import { routing } from '@/i18n/routing';
import { getSiteContent } from '@/server/content';
import { projectPageStyles } from './page.styles';

export async function generateStaticParams() {
  const { projects } = await getSiteContent();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/proyectos/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const { profile, projects } = await getSiteContent();
  const project = projects.find((candidate) => candidate.slug === slug);
  if (!project) return {};

  const path = `proyectos/${slug}`;
  return {
    title: `${project.client[locale]} · ${profile.name}`,
    description: withoutEmphasis(project.bullets[0]?.text[locale] ?? ''),
    alternates: {
      canonical: `/${locale}/${path}`,
      languages: Object.fromEntries(routing.locales.map((other) => [other, `/${other}/${path}`])),
    },
  };
}

export default async function ProjectPage({ params }: PageProps<'/[locale]/proyectos/[slug]'>) {
  const { slug } = await params;
  const { projects } = await getSiteContent();
  if (!projects.some((project) => project.slug === slug)) notFound();

  return (
    <>
      <Backdrop />
      <div className={projectPageStyles()}>
        <ProjectView slug={slug} headingLevel="h1" />
      </div>
    </>
  );
}
