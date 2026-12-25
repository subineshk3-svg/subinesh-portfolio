import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/admin/ProjectForm";

export default function NewProjectPage() {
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
          Create
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Add New Project
        </h1>
      </div>
      <ProjectForm />
    </div>
  );
}
