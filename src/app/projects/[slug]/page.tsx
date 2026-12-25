import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailClient } from "@/components/portfolio/ProjectDetailClient";
import { getPublishedProjectBySlug } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return {
    title: project.title,
    description: project.short_description,
    openGraph: project.cover_image
      ? { images: [{ url: project.cover_image }] }
      : undefined,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project, related } = await getPublishedProjectBySlug(slug);

  // If unpublished or deleted, this route must no longer be publicly accessible
  if (!project) {
    notFound();
  }

  return <ProjectDetailClient project={project} related={related} />;
}
