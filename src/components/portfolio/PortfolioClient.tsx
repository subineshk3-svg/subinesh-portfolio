"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "@/components/portfolio/Navbar";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { EducationSection } from "@/components/portfolio/EducationSection";
import { InterestsSection } from "@/components/portfolio/InterestsSection";
import { JourneySection } from "@/components/portfolio/JourneySection";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";
import type { PortfolioData } from "@/types/database";

gsap.registerPlugin(ScrollTrigger);

export function PortfolioClient({ data }: { data: PortfolioData }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { profile, projects, skills, education, journey, interests, settings } = data;
  const vis = settings.sectionVisibility;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Apply editable theme accents from Supabase site_settings
    root.style.setProperty("--accent-blue", settings.accentBlue);
    root.style.setProperty("--accent-cyan", settings.accentCyan);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Smooth top scroll progress bar
      gsap.to(".scroll-progress-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.25,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [settings.accentBlue, settings.accentCyan]);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#050505] text-white">
      {/* Hairline cinematic scroll progress bar */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar fixed inset-x-0 top-0 z-[60] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#2563FF] via-[#00D9FF] to-[#2563FF]"
      />

      <Navbar visibility={vis} />

      <main>
        {vis.hero !== false && <HeroSection profile={profile} settings={settings} />}
        {vis.about !== false && <AboutSection settings={settings} />}
        {vis.skills !== false && <SkillsSection skills={skills} />}
        {vis.projects !== false && <ProjectsSection projects={projects} />}
        {vis.education !== false && <EducationSection education={education} />}
        {vis.interests !== false && (
          <InterestsSection interests={interests} settings={settings} />
        )}
        {vis.journey !== false && <JourneySection journey={journey} />}
        {vis.contact !== false && <ContactSection profile={profile} settings={settings} />}
      </main>

      <Footer />
    </div>
  );
}
