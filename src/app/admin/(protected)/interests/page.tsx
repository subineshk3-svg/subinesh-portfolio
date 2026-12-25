import React from "react";
import { InterestsManager } from "@/components/admin/InterestsManager";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { InterestItem } from "@/types/database";

export default async function AdminInterestsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("interests").select("*");

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Technology Laboratory
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Interests Management
        </h1>
      </div>
      <InterestsManager initialItems={(data as InterestItem[]) || []} />
    </div>
  );
}
