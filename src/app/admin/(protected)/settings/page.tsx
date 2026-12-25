import React from "react";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getPublicPortfolioData } from "@/lib/data";

export default async function AdminSettingsPage() {
  const data = await getPublicPortfolioData();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Configuration
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Website Settings
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Customize hero/about copy, theme accents, optional Tripo .glb model URL, and section visibility.
        </p>
      </div>
      <SettingsForm initialSettings={data.settings} />
    </div>
  );
}
