import React from "react";
import { SkillsManager } from "@/components/admin/SkillsManager";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { Skill } from "@/types/database";

export default async function AdminSkillsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("skills")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Technology Universe
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Skills Management
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Add, edit, reorder, hide, or remove skills displayed in the 3D universe.
        </p>
      </div>
      <SkillsManager initialSkills={(data as Skill[]) || []} />
    </div>
  );
}
