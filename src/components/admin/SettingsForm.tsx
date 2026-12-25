"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ResolvedSiteSettings, SectionVisibility } from "@/types/database";

const SECTION_LABELS: Array<{ key: keyof SectionVisibility; label: string }> = [
  { key: "hero", label: "Hero Section" },
  { key: "about", label: "About Me" },
  { key: "skills", label: "Technical Skills" },
  { key: "projects", label: "Project Showcase" },
  { key: "education", label: "Education Timeline" },
  { key: "interests", label: "Technology Interests" },
  { key: "journey", label: "Journey & Vision" },
  { key: "contact", label: "Contact Section" },
];

export function SettingsForm({ initialSettings }: { initialSettings: ResolvedSiteSettings }) {
  const router = useRouter();
  const [heroSubheadline, setHeroSubheadline] = useState(initialSettings.heroSubheadline);
  const [heroIntro, setHeroIntro] = useState(initialSettings.heroIntro);
  const [aboutHeading, setAboutHeading] = useState(initialSettings.aboutHeading);
  const [aboutParagraphs, setAboutParagraphs] = useState(
    initialSettings.aboutParagraphs.join("\n\n")
  );
  const [philosophy, setPhilosophy] = useState(initialSettings.philosophy);
  const [interestsHeading, setInterestsHeading] = useState(initialSettings.interestsHeading);
  const [contactHeading, setContactHeading] = useState(initialSettings.contactHeading);
  const [contactDescription, setContactDescription] = useState(
    initialSettings.contactDescription
  );
  const [accentBlue, setAccentBlue] = useState(initialSettings.accentBlue);
  const [accentCyan, setAccentCyan] = useState(initialSettings.accentCyan);
  const [heroModelGlbUrl, setHeroModelGlbUrl] = useState(initialSettings.heroModelGlbUrl);
  const [visibility, setVisibility] = useState<SectionVisibility>(
    initialSettings.sectionVisibility
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const supabase = createClient();
      const rows = [
        { setting_key: "hero_subheadline", setting_value: heroSubheadline.trim() },
        { setting_key: "hero_intro", setting_value: heroIntro.trim() },
        { setting_key: "about_heading", setting_value: aboutHeading.trim() },
        { setting_key: "about_paragraphs", setting_value: aboutParagraphs.trim() },
        { setting_key: "philosophy", setting_value: philosophy.trim() },
        { setting_key: "interests_heading", setting_value: interestsHeading.trim() },
        { setting_key: "contact_heading", setting_value: contactHeading.trim() },
        { setting_key: "contact_description", setting_value: contactDescription.trim() },
        { setting_key: "accent_blue", setting_value: accentBlue.trim() },
        { setting_key: "accent_cyan", setting_value: accentCyan.trim() },
        { setting_key: "hero_model_glb_url", setting_value: heroModelGlbUrl.trim() },
        { setting_key: "section_visibility", setting_value: JSON.stringify(visibility) },
      ];

      const { error } = await supabase
        .from("site_settings")
        .upsert(rows, { onConflict: "setting_key" });

      if (error) throw error;
      setFeedback({ type: "success", text: "Website settings saved successfully." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {feedback.text}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">Hero &amp; About Copy</h2>
        <div className="mt-5 space-y-4">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Hero Subheadline
            </label>
            <input
              type="text"
              value={heroSubheadline}
              onChange={(e) => setHeroSubheadline(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Hero Introduction
            </label>
            <textarea
              rows={3}
              value={heroIntro}
              onChange={(e) => setHeroIntro(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
                About Heading
              </label>
              <input
                type="text"
                value={aboutHeading}
                onChange={(e) => setAboutHeading(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
                Personal Philosophy
              </label>
              <input
                type="text"
                value={philosophy}
                onChange={(e) => setPhilosophy(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              About Paragraphs (separate with blank line)
            </label>
            <textarea
              rows={5}
              value={aboutParagraphs}
              onChange={(e) => setAboutParagraphs(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">Theme Accents &amp; 3D Model</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Electric Blue Accent
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={accentBlue}
                onChange={(e) => setAccentBlue(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={accentBlue}
                onChange={(e) => setAccentBlue(e.target.value)}
                className="flex-1 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Neon Cyan Accent
            </label>
            <div className="mt-2 flex items-center gap-3">
              <input
                type="color"
                value={accentCyan}
                onChange={(e) => setAccentCyan(e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-white/15 bg-transparent"
              />
              <input
                type="text"
                value={accentCyan}
                onChange={(e) => setAccentCyan(e.target.value)}
                className="flex-1 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 font-mono text-xs text-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Optional Hero .GLB Model URL
            </label>
            <input
              type="text"
              value={heroModelGlbUrl}
              onChange={(e) => setHeroModelGlbUrl(e.target.value)}
              placeholder="/models/tripo-hero.glb"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2.5 font-mono text-xs text-white"
            />
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Interests Heading
            </label>
            <input
              type="text"
              value={interestsHeading}
              onChange={(e) => setInterestsHeading(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Contact Heading
            </label>
            <input
              type="text"
              value={contactHeading}
              onChange={(e) => setContactHeading(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Contact Description
          </label>
          <textarea
            rows={2}
            value={contactDescription}
            onChange={(e) => setContactDescription(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white"
          />
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">Section Visibility</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SECTION_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white"
            >
              <input
                type="checkbox"
                checked={visibility[key] !== false}
                onChange={(e) =>
                  setVisibility((prev) => ({ ...prev, [key]: e.target.checked }))
                }
                className="accent-[#00D9FF]"
              />
              {label}
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#1e54e0] disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
