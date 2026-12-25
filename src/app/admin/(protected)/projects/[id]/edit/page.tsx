import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { Project } from "@/types/database";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdminPage();

  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-2 text-xs text-[#A0A0A0] hover:text-[#00D9FF]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Edit Project
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          {data.title}
        </h1>
      </div>
      <ProjectForm initialProject={data as Project} />
    </div>
  );
}
