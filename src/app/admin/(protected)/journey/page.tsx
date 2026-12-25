import React from "react";
import { JourneyManager } from "@/components/admin/JourneyManager";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { JourneyMilestone } from "@/types/database";

export default async function AdminJourneyPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("journey")
    .select("*")
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Journey &amp; Vision
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Journey Milestones
        </h1>
      </div>
      <JourneyManager initialItems={(data as JourneyMilestone[]) || []} />
    </div>
  );
}
