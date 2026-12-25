import React from "react";
import { EducationManager } from "@/components/admin/EducationManager";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { EducationItem } from "@/types/database";

export default async function AdminEducationPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("education")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Academic Timeline
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Education Management
        </h1>
      </div>
      <EducationManager initialItems={(data as EducationItem[]) || []} />
    </div>
  );
}
