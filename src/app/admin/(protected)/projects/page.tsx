import React from "react";
import { ProjectsTable } from "@/components/admin/ProjectsTable";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { Project } from "@/types/database";

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdminPage();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Project Management
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Projects
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Create, edit, publish, feature, or remove portfolio projects dynamically.
        </p>
      </div>
      <ProjectsTable initialProjects={(data as Project[]) || []} />
    </div>
  );
}
