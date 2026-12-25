"use client";

import React from "react";
import { motion } from "framer-motion";
import { Cpu, Database, Dna, Layers } from "lucide-react";
import type { ResolvedSiteSettings } from "@/types/database";

const PILLARS = [
  {
    icon: Layers,
    label: "Software Architecture",
    detail: "Full-stack systems, modern web apps, and clean API design.",
  },
  {
    icon: Database,
    label: "AI & Data Science",
    detail: "Machine learning exploration and mathematical modeling.",
  },
  {
    icon: Cpu,
    label: "Embedded & IoT",
    detail: "ESP32, microcontrollers, hardware interfacing, and robotics.",
  },
  {
    icon: Dna,
    label: "Bioinformatics",
    detail: "Computational perspectives on biological systems.",
  },
];

export function AboutSection({ settings }: { settings: ResolvedSiteSettings }) {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#050505] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute -left-32 top-1/3 h-[380px] w-[380px] rounded-full bg-[#2563FF]/10 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left heading & philosophy */}
          <div className="lg:col-span-5">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]"
            >
              01 &bull; About Me
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.08 }}
              className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl"
            >
              {settings.aboutHeading}
            </motion.h2>

            <motion.blockquote
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: 0.16 }}
              className="mt-8 border-l-2 border-[#00D9FF] pl-5"
            >
              <p className="font-display text-xl font-medium leading-snug text-white sm:text-2xl">
                &ldquo;{settings.philosophy}&rdquo;
              </p>
              <footer className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#A0A0A0]">
                Personal Philosophy
              </footer>
            </motion.blockquote>
          </div>

          {/* Right storytelling paragraphs + domain pillars */}
          <div className="lg:col-span-7">
            <div className="space-y-6">
              {settings.aboutParagraphs.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: 0.08 * idx, duration: 0.6 }}
                  className="text-lg leading-relaxed text-[#d4d4d8] sm:text-xl"
                >
                  {paragraph}
                </motion.p>
              ))}
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2">
              {PILLARS.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ delay: 0.06 * idx }}
                    className="glass-panel group rounded-2xl p-5 transition duration-300 hover:border-[#00D9FF]/40 hover:bg-[#101420]/70"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#2563FF]/10 text-[#00D9FF] transition group-hover:scale-105 group-hover:border-[#00D9FF]/40">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-base font-semibold text-white">
                      {pillar.label}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">
                      {pillar.detail}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
