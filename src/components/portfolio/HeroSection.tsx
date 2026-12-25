"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";
import type { Profile, ResolvedSiteSettings } from "@/types/database";

const HeroCanvas = dynamic(
  () => import("@/components/three/HeroCanvas").then((m) => m.HeroCanvas),
  { ssr: false }
);

export function HeroSection({
  profile,
  settings,
}: {
  profile: Profile;
  settings: ResolvedSiteSettings;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handlePortraitMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 8, y: px * 10 });
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#050505] pt-24 pb-16"
    >
      {/* Interactive 3D backdrop */}
      <HeroCanvas
        accentBlue={settings.accentBlue}
        accentCyan={settings.accentCyan}
        glbUrl={settings.heroModelGlbUrl}
      />

      {/* Atmospheric vignette overlays for crisp text contrast */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-transparent to-[#050505]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050505]/92 via-[#050505]/55 to-transparent" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left copy column */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#00D9FF]/30 bg-[#101014]/70 px-4 py-1.5 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#d4d4d8]">
              {profile.name.toUpperCase()}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.78, delay: 0.08 }}
            className="mt-6 font-display text-5xl font-bold leading-[0.98] tracking-tight text-white sm:text-6xl xl:text-7xl"
          >
            {profile.headline.split(" ").slice(0, 2).join(" ")}
            <br />
            <span className="text-accent-gradient">
              {profile.headline.split(" ").slice(2).join(" ") || "FUTURE."}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.18 }}
            className="mt-5 font-mono text-xs font-medium uppercase tracking-[0.22em] text-[#00D9FF] sm:text-sm"
          >
            {settings.heroSubheadline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.28 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#A0A0A0] sm:text-lg"
          >
            {settings.heroIntro}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 0.38 }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => scrollTo("about")}
              className="group inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-[0_0_32px_rgba(37,99,255,0.45)] transition hover:bg-[#1e54e0] hover:shadow-[0_0_40px_rgba(0,217,255,0.4)]"
            >
              Explore My Universe
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </button>

            <Link
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("projects");
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
            >
              View Projects
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => scrollTo("contact")}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#A0A0A0] transition hover:border-white/30 hover:text-white"
            >
              Contact Me
            </button>
          </motion.div>
        </div>

        {/* Right portrait column — real uploaded portrait with cinematic lighting & depth */}
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.22 }}
            onMouseMove={handlePortraitMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{
              transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              transition: "transform 180ms ease-out",
            }}
            className="relative w-full max-w-[360px] sm:max-w-[400px]"
          >
            {/* Ambient halo behind portrait */}
            <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-[#2563FF]/30 via-transparent to-[#00D9FF]/25 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/12 bg-[#050505] shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              {/* Subtle top specular accent */}
              <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#00D9FF]/70 to-transparent" />

              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#050505]">
                <img
                  src={profile.profile_image || "/images/subinesh-portrait.jpg"}
                  alt={`${profile.name} portrait`}
                  className="portrait-vignette h-full w-full object-cover object-top"
                />
                {/* Cinematic dual-tone rim sheen without altering facial identity */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#2563FF]/18 via-transparent to-[#00D9FF]/12 mix-blend-screen" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050505] via-[#050505]/60 to-transparent" />
              </div>

              <div className="relative z-10 -mt-12 px-6 pb-5">
                <div className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3">
                  <div>
                    <p className="font-display text-sm font-semibold text-white">
                      {profile.name}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00D9FF]">
                      ECE &bull; IITM Data Science
                    </p>
                  </div>
                  <span className="h-2.5 w-2.5 rounded-full bg-[#00D9FF] shadow-[0_0_12px_#00D9FF]" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Animated scroll indicator */}
      <button
        type="button"
        onClick={() => scrollTo("about")}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[#A0A0A0] transition hover:text-[#00D9FF] sm:flex"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
          Scroll
        </span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="flex h-8 w-5 items-start justify-center rounded-full border border-white/20 p-1"
        >
          <span className="h-2 w-1 rounded-full bg-[#00D9FF]" />
        </motion.span>
      </button>
    </section>
  );
}
