import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "@/data/site";
import { WorkDetailView } from "@/components/WorkDetailView";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Project not found | Deepesh Gupta" };
  }
  return {
    title: `${project.title} | Deepesh Gupta`,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
  };
}

export default async function WorkSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const project = projects[idx];
  const nextProject = projects[(idx + 1) % projects.length];

  return <WorkDetailView project={project} nextProject={nextProject} />;
}
