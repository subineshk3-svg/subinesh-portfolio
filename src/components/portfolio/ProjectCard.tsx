"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Github, Star } from "lucide-react";
import { safeUrl } from "@/lib/utils";
import type { Project } from "@/types/database";

export function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const githubHref = safeUrl(project.github_url);
  const demoHref = safeUrl(project.demo_url);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 5, y: px * 6 });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ delay: Math.min(index * 0.06, 0.3), duration: 0.5 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 160ms ease-out",
      }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#101014]/85 transition-colors hover:border-[#00D9FF]/45"
    >
      {/* Cover image */}
      <Link
        href={`/projects/${project.slug}`}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#0a0c14]"
      >
        {project.cover_image ? (
          <img
            src={project.cover_image}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0b1024] via-[#090910] to-[#050505]">
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#00D9FF]/70">
              {project.category}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101014] via-transparent to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/15 bg-[#050505]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#00D9FF] backdrop-blur-md">
            {project.category}
          </span>
          {project.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#2563FF]/50 bg-[#2563FF]/25 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-md">
              <Star className="h-3 w-3 fill-current" />
              Featured
            </span>
          )}
        </div>

        <span className="absolute right-4 top-4 rounded-full border border-white/10 bg-[#050505]/80 px-3 py-1 font-mono text-[10px] text-[#d4d4d8] backdrop-blur-md">
          {project.status}
        </span>
      </Link>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-6">
        <Link href={`/projects/${project.slug}`}>
          <h3 className="font-display text-xl font-semibold tracking-tight text-white transition group-hover:text-[#00D9FF]">
            {project.title}
          </h3>
        </Link>
        <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#A0A0A0]">
          {project.short_description}
        </p>

        {/* Tech stack */}
        {project.technologies && project.technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#d4d4d8]"
              >
                {tech}
              </span>
            ))}
            {project.technologies.length > 5 && (
              <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[10px] text-[#A0A0A0]">
                +{project.technologies.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-5">
          <div className="flex items-center gap-2">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-xs font-medium text-[#d4d4d8] transition hover:border-white/35 hover:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                GitHub
              </a>
            )}
            {demoHref && (
              <a
                href={demoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/12 px-3 py-1.5 text-xs font-medium text-[#d4d4d8] transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live Demo
              </a>
            )}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#00D9FF] transition hover:text-white"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
