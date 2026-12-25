"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, FolderOpen } from "lucide-react";
import { PROJECT_CATEGORIES } from "@/config/site.config";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import type { Project } from "@/types/database";

type ViewMode = "featured" | "latest" | "all";

export function ProjectsSection({
  projects,
  showArchiveLink = true,
}: {
  projects: Project[];
  showArchiveLink?: boolean;
}) {
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [category, setCategory] = useState<string>("All");

  const availableCategories = useMemo(() => {
    const present = Array.from(new Set(projects.map((p) => p.category)));
    const ordered = PROJECT_CATEGORIES.filter((c) => present.includes(c));
    return ["All", ...ordered];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    let list = [...projects];
    if (viewMode === "featured") {
      list = list.filter((p) => p.is_featured);
    } else if (viewMode === "latest") {
      list.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      list = list.slice(0, 6);
    }
    if (category !== "All") {
      list = list.filter((p) => p.category === category);
    }
    return list;
  }, [projects, viewMode, category]);

  return (
    <section
      id="projects"
      className="relative overflow-hidden bg-[#050505] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-[360px] w-[360px] rounded-full bg-[#2563FF]/10 blur-[130px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
              03 &bull; Ideas Into Reality
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Project Showcase
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[#A0A0A0]">
              Dynamically powered builds across software engineering, AI, IoT,
              embedded systems, robotics, and bioinformatics.
            </p>
          </div>

          {showArchiveLink && projects.length > 0 && (
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#00D9FF] transition hover:text-white"
            >
              View All Projects
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* View tabs & category filters (only shown when projects exist) */}
        {projects.length > 0 && (
          <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="inline-flex w-fit rounded-full border border-white/10 bg-[#101014] p-1">
              {(["all", "featured", "latest"] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setViewMode(mode)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
                    viewMode === mode
                      ? "bg-[#2563FF] text-white"
                      : "text-[#A0A0A0] hover:text-white"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                    category === cat
                      ? "border-[#00D9FF] bg-[#00D9FF]/15 text-white"
                      : "border-white/10 text-[#A0A0A0] hover:border-white/25 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Dynamic Grid or Elegant Empty State */}
        {projects.length === 0 ? (
          <div className="glass-panel mt-12 rounded-3xl px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00D9FF]/30 bg-[#2563FF]/10 text-[#00D9FF]">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-6 font-display text-2xl font-semibold text-white">
              Projects Coming Soon
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A0A0A0]">
              No projects have been published yet. Every project displayed here is
              loaded dynamically from the database — never hardcoded or invented.
            </p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="glass-panel mt-12 rounded-3xl px-6 py-16 text-center">
            <p className="font-display text-lg font-medium text-white">
              No projects match this filter yet.
            </p>
            <button
              type="button"
              onClick={() => {
                setViewMode("all");
                setCategory("All");
              }}
              className="mt-4 rounded-full border border-[#00D9FF]/40 px-5 py-2 text-xs font-medium text-[#00D9FF] transition hover:bg-[#00D9FF]/10"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
