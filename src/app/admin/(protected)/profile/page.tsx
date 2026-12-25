import React from "react";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { Profile } from "@/types/database";

export default async function AdminProfilePage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase.from("profiles").select("*").limit(1).maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Identity
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Profile Management
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Update your name, headline, bio, contact info, social links, and portrait photo.
        </p>
      </div>
      <ProfileForm initialProfile={(data as Profile) || null} />
    </div>
  );
}
