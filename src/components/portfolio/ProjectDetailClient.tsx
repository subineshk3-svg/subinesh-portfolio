"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  Github,
  PlayCircle,
  Star,
  X,
} from "lucide-react";
import { Navbar } from "@/components/portfolio/Navbar";
import { Footer } from "@/components/portfolio/Footer";
import { ProjectCard } from "@/components/portfolio/ProjectCard";
import { formatDate, getVideoEmbedUrl, safeUrl } from "@/lib/utils";
import type { Project } from "@/types/database";

export function ProjectDetailClient({
  project,
  related,
}: {
  project: Project;
  related: Project[];
}) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const githubHref = safeUrl(project.github_url);
  const demoHref = safeUrl(project.demo_url);
  const video = getVideoEmbedUrl(project.video_url);

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#A0A0A0] transition hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <header className="mt-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-[#00D9FF]/40 bg-[#00D9FF]/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#00D9FF]">
              {project.category}
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-mono text-[11px] text-[#d4d4d8]">
              {project.status}
            </span>
            {project.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#2563FF]/50 bg-[#2563FF]/20 px-3 py-1 font-mono text-[11px] text-white">
                <Star className="h-3 w-3 fill-current" />
                Featured
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-[#A0A0A0]">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(project.created_at)}
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {project.title}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#A0A0A0]">
            {project.short_description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#101014] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
              >
                <Github className="h-4 w-4" />
                View Repository
              </a>
            )}
            {demoHref && (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-[0_0_24px_rgba(37,99,255,0.4)] transition hover:bg-[#1e54e0]"
              >
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </a>
            )}
          </div>
        </header>

        {/* Hero Cover */}
        {project.cover_image && (
          <div className="mt-10 overflow-hidden rounded-3xl border border-white/10 bg-[#101014]">
            <img
              src={project.cover_image}
              alt={project.title}
              className="max-h-[560px] w-full object-cover"
            />
          </div>
        )}

        {/* Problem & Solution */}
        {(project.problem_statement || project.solution) && (
          <section className="mt-12 grid gap-6 md:grid-cols-2">
            {project.problem_statement && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#00D9FF]">
                  Problem Statement
                </p>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#d4d4d8] sm:text-base">
                  {project.problem_statement}
                </p>
              </div>
            )}
            {project.solution && (
              <div className="glass-panel rounded-3xl p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#2563FF]">
                  Proposed Solution
                </p>
                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#d4d4d8] sm:text-base">
                  {project.solution}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Detailed Explanation */}
        {project.full_description && (
          <section className="mt-12 glass-panel rounded-3xl p-6 sm:p-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#00D9FF]">
              Overview &amp; Technical Breakdown
            </p>
            <div className="mt-5 whitespace-pre-line text-base leading-relaxed text-[#d4d4d8]">
              {project.full_description}
            </div>
          </section>
        )}

        {/* Technologies */}
        {project.technologies && project.technologies.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-semibold text-white">
              Technologies Used
            </h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[#2563FF]/35 bg-[#2563FF]/10 px-4 py-2 font-mono text-xs text-white"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Video Showcase */}
        {video.src && (
          <section className="mt-14">
            <div className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-[#00D9FF]" />
              <h2 className="font-display text-2xl font-semibold text-white">
                Project Video
              </h2>
            </div>
            <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-[#101014]">
              {video.type === "iframe" ? (
                <div className="aspect-video w-full">
                  <iframe
                    src={video.src}
                    title={`${project.title} video`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video src={video.src} controls className="w-full" />
              )}
            </div>
          </section>
        )}

        {/* Screenshots Gallery */}
        {project.screenshots && project.screenshots.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-white">
              Screenshots
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.screenshots.map((shot, idx) => (
                <button
                  key={`${shot}-${idx}`}
                  type="button"
                  onClick={() => setLightboxUrl(shot)}
                  className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101014] transition hover:border-[#00D9FF]/50"
                >
                  <img
                    src={shot}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Related Projects */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-white/10 pt-14">
            <h2 className="font-display text-3xl font-bold text-white">
              Related Projects
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((rel, idx) => (
                <ProjectCard key={rel.id} project={rel} index={idx} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              aria-label="Close image preview"
              onClick={() => setLightboxUrl(null)}
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#101014] text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxUrl}
              alt="Enlarged screenshot"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-full rounded-2xl border border-white/15 object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
