"use client";

import React from "react";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import type { JourneyMilestone } from "@/types/database";

export function JourneySection({ journey }: { journey: JourneyMilestone[] }) {
  return (
    <section
      id="journey"
      className="relative overflow-hidden bg-[#08080c] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D9FF]/25 to-transparent" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
            06 &bull; Journey &amp; Vision
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            My Journey and Vision
          </h2>
          <p className="mt-3 text-base text-[#A0A0A0]">
            Ongoing explorations and future ambitions across engineering disciplines.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {journey.map((milestone, idx) => (
            <motion.div
              key={milestone.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.05 }}
              className="glass-panel group rounded-3xl p-6 transition hover:border-[#00D9FF]/40"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#2563FF]/10 text-[#00D9FF]">
                  <Compass className="h-4 w-4" />
                </span>
                {milestone.date && (
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
                    {milestone.date}
                  </span>
                )}
              </div>
              <h3 className="mt-5 font-display text-xl font-semibold text-white">
                {milestone.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A0A0A0]">
                {milestone.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
