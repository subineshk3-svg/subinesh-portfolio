import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/portfolio/Navbar";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { Footer } from "@/components/portfolio/Footer";
import { getPublishedProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Published engineering, software, AI, IoT, embedded, robotics, and bioinformatics projects by Subinesh K.",
};

export default async function ProjectsPage() {
  const { projects } = await getPublishedProjects();

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />
      <main className="pt-12">
        <ProjectsSection projects={projects} showArchiveLink={false} />
      </main>
      <Footer />
    </div>
  );
}
