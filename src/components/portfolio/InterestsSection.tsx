"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Atom,
  Bot,
  Brain,
  Cpu,
  Dna,
  Microchip,
  Radio,
  Sparkles,
} from "lucide-react";
import type { InterestItem, ResolvedSiteSettings } from "@/types/database";

function getInterestIcon(title: string) {
  const t = title.toLowerCase();
  if (t.includes("artificial") || t.includes("ai")) return Brain;
  if (t.includes("robot")) return Bot;
  if (t.includes("semiconductor")) return Microchip;
  if (t.includes("embedded")) return Cpu;
  if (t.includes("internet of things") || t.includes("iot")) return Radio;
  if (t.includes("bio")) return Dna;
  if (t.includes("hardware")) return Atom;
  return Sparkles;
}

export function InterestsSection({
  interests,
  settings,
}: {
  interests: InterestItem[];
  settings: ResolvedSiteSettings;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="interests"
      className="relative overflow-hidden bg-[#050505] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563FF]/8 blur-[140px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
            05 &bull; Technology Laboratory
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {settings.interestsHeading}
          </h2>
        </div>

        {/* Full-width responsive grid of domain cards */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {interests.map((item, idx) => {
            const Icon = getInterestIcon(item.title);
            const isActive = activeIndex === idx;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.04 }}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
                className={`group flex h-full flex-col rounded-2xl border p-6 text-left transition duration-300 ${
                  isActive
                    ? "border-[#00D9FF]/60 bg-[#2563FF]/12 shadow-[0_0_28px_rgba(37,99,255,0.2)]"
                    : "border-white/10 bg-[#101014]/70 hover:border-white/25"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#050505] text-[#00D9FF] transition group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#A0A0A0]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-[#00D9FF]/80">
                  {item.category}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
                  {item.description}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
