"use client";

import React from "react";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import type { EducationItem } from "@/types/database";

export function EducationSection({ education }: { education: EducationItem[] }) {
  return (
    <section
      id="education"
      className="relative overflow-hidden bg-[#08080c] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2563FF]/35 to-transparent" />
      <div className="pointer-events-none absolute left-1/4 top-1/2 h-[360px] w-[360px] rounded-full bg-[#00D9FF]/8 blur-[130px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
            04 &bull; My Academic Journey
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Education
          </h2>
          <p className="mt-3 text-base text-[#A0A0A0]">
            Building parallel foundations across electronics hardware and data-driven
            software systems.
          </p>
        </div>

        {/* Animated Futuristic Timeline */}
        <div className="relative mt-16 pl-8 sm:pl-12">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            style={{ transformOrigin: "top" }}
            className="absolute bottom-0 left-[13px] top-0 w-px bg-gradient-to-b from-[#00D9FF] via-[#2563FF] to-transparent sm:left-[17px]"
          />

          <div className="space-y-10">
            {education.map((item, idx) => {
              const dateRange = [item.start_date, item.end_date]
                .filter(Boolean)
                .join(" — ");

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: idx * 0.1, duration: 0.55 }}
                  className="relative"
                >
                  {/* Node indicator */}
                  <span className="absolute -left-8 top-6 flex h-7 w-7 items-center justify-center rounded-full border border-[#00D9FF]/60 bg-[#050505] shadow-[0_0_20px_rgba(0,217,255,0.45)] sm:-left-12 sm:h-9 sm:w-9">
                    <GraduationCap className="h-3.5 w-3.5 text-[#00D9FF] sm:h-4 sm:w-4" />
                  </span>

                  <div className="glass-panel rounded-3xl p-6 transition hover:border-[#00D9FF]/40 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#00D9FF]">
                        {item.institution}
                      </span>
                      {dateRange && (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[#A0A0A0]">
                          {dateRange}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">
                      {item.qualification}
                    </h3>
                    {item.description && (
                      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#A0A0A0] sm:text-base">
                        {item.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Academic Interests */}
        <div className="mt-16 rounded-3xl border border-white/10 bg-[#101014]/60 p-6 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#A0A0A0]">
            Core Academic Interests
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {siteConfig.academicInterests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-[#2563FF]/35 bg-[#2563FF]/10 px-4 py-2 text-xs font-medium text-white transition hover:border-[#00D9FF]/60 hover:bg-[#00D9FF]/15"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
