"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Brain,
  Code2,
  Cpu,
  Database,
  Dna,
  Globe,
  Layers,
  Microchip,
  Radio,
  Bot,
  Sparkles,
  Terminal,
} from "lucide-react";
import { SKILL_CATEGORIES } from "@/config/site.config";
import type { Skill } from "@/types/database";

const SkillsUniverseCanvas = dynamic(
  () =>
    import("@/components/three/SkillsUniverseCanvas").then(
      (m) => m.SkillsUniverseCanvas
    ),
  { ssr: false }
);

function getSkillIcon(name: string, category: string) {
  const n = name.toLowerCase();
  if (n.includes("python") || n.includes("javascript")) return Terminal;
  if (n.includes("database")) return Database;
  if (n.includes("robot")) return Bot;
  if (n.includes("bio") || n.includes("computational")) return Dna;
  if (n.includes("esp") || n.includes("microcontroller")) return Microchip;
  if (n.includes("iot")) return Radio;
  if (n.includes("react") || n.includes("html") || n.includes("css")) return Globe;
  if (n.includes("mern") || n.includes("full stack")) return Layers;
  if (category.includes("Artificial")) return Brain;
  if (category.includes("Hardware")) return Cpu;
  if (category.includes("Emerging")) return Sparkles;
  return Code2;
}

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(
    skills[0] ?? null
  );

  const categories = useMemo(() => {
    const present = Array.from(new Set(skills.map((s) => s.category)));
    const ordered = SKILL_CATEGORIES.filter((c) => present.includes(c));
    const extras = present.filter(
      (c) => !(SKILL_CATEGORIES as readonly string[]).includes(c)
    );
    return ["All", ...ordered, ...extras];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    if (activeCategory === "All") return skills;
    return skills.filter((s) => s.category === activeCategory);
  }, [skills, activeCategory]);

  return (
    <section
      id="skills"
      className="relative overflow-hidden bg-[#08080c] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D9FF]/25 to-transparent" />
      <div className="pointer-events-none absolute right-0 top-1/4 h-[420px] w-[420px] rounded-full bg-[#00D9FF]/8 blur-[130px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
              02 &bull; Technology Universe
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Technical Skills
            </h2>
            <p className="mt-3 max-w-2xl text-base text-[#A0A0A0]">
              A multidisciplinary toolkit connecting software engineering, data science,
              embedded electronics, and emerging computational domains.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-10 flex flex-wrap gap-2">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition ${
                  isActive
                    ? "border-[#00D9FF] bg-[#2563FF]/20 text-white shadow-[0_0_20px_rgba(0,217,255,0.2)]"
                    : "border-white/10 bg-[#101014]/60 text-[#A0A0A0] hover:border-white/25 hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3D Interactive Visualization + Selected Skill Inspector */}
        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SkillsUniverseCanvas
              skills={skills}
              activeCategory={activeCategory}
              selectedSkillId={selectedSkill?.id ?? null}
              onSelectSkill={(s) => setSelectedSkill(s)}
            />
          </div>

          <div className="flex flex-col justify-between lg:col-span-4">
            <div className="glass-panel flex h-full flex-col justify-between rounded-2xl p-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#00D9FF]">
                  Active Node
                </p>
                {selectedSkill ? (
                  <motion.div
                    key={selectedSkill.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mt-4"
                  >
                    <h3 className="font-display text-2xl font-semibold text-white">
                      {selectedSkill.name}
                    </h3>
                    <p className="mt-1.5 font-mono text-xs text-[#2563FF]">
                      {selectedSkill.category}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#A0A0A0]">
                      {selectedSkill.description ||
                        "Core engineering domain explored across academic and hands-on technology builds."}
                    </p>
                  </motion.div>
                ) : (
                  <p className="mt-4 text-sm text-[#A0A0A0]">
                    Select a node in the 3D lattice or hover any skill below to view details.
                  </p>
                )}
              </div>

              <div className="mt-8 border-t border-white/10 pt-4 text-xs text-[#A0A0A0]">
                Showing{" "}
                <span className="font-mono text-white">{filteredSkills.length}</span>{" "}
                technologies in{" "}
                <span className="text-[#00D9FF]">{activeCategory}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categorized Skills Grid (No invented proficiency percentages) */}
        <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSkills.map((skill, idx) => {
            const Icon = getSkillIcon(skill.name, skill.category);
            const isSelected = selectedSkill?.id === skill.id;
            return (
              <motion.button
                key={skill.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: Math.min(idx * 0.025, 0.25) }}
                onMouseEnter={() => setSelectedSkill(skill)}
                onClick={() => setSelectedSkill(skill)}
                className={`group rounded-2xl border p-4 text-left transition duration-300 ${
                  isSelected
                    ? "border-[#00D9FF]/60 bg-[#2563FF]/12 shadow-[0_0_25px_rgba(37,99,255,0.18)]"
                    : "border-white/8 bg-[#101014]/70 hover:border-white/25 hover:bg-[#141620]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#050505] text-[#00D9FF] transition group-hover:border-[#00D9FF]/50">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="truncate font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
                    {skill.category.split(" ")[0]}
                  </span>
                </div>
                <h3 className="mt-3.5 font-display text-base font-semibold text-white">
                  {skill.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#A0A0A0]">
                  {skill.description}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
