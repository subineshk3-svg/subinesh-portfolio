import React from "react";
import Link from "next/link";
import {
  Compass,
  FolderKanban,
  Mail,
  Plus,
  Rocket,
  Star,
  FileEdit,
  Clock,
} from "lucide-react";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import { formatDate } from "@/lib/utils";
import type { ContactMessage, Project } from "@/types/database";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdminPage();

  const [projectsRes, journeyRes, messagesRes] = await Promise.all([
    supabase.from("projects").select("*").order("updated_at", { ascending: false }),
    supabase.from("journey").select("id", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const projects: Project[] = projectsRes.data || [];
  const totalProjects = projects.length;
  const publishedProjects = projects.filter((p) => p.is_published).length;
  const draftProjects = projects.filter((p) => !p.is_published).length;
  const featuredProjects = projects.filter((p) => p.is_featured).length;
  const inProgressProjects = projects.filter((p) => p.status === "In Progress").length;
  const totalMilestones = journeyRes.count ?? 0;
  const recentMessages: ContactMessage[] = messagesRes.data || [];

  const stats = [
    { label: "Total Projects", value: totalProjects, icon: FolderKanban },
    { label: "Published", value: publishedProjects, icon: Rocket },
    { label: "Drafts / Hidden", value: draftProjects, icon: FileEdit },
    { label: "Featured", value: featuredProjects, icon: Star },
    { label: "In Progress", value: inProgressProjects, icon: Clock },
    { label: "Timeline Milestones", value: totalMilestones, icon: Compass },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
            Dashboard Overview
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
            Portfolio Control Center
          </h1>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1e54e0]"
        >
          <Plus className="h-4 w-4" />
          Add New Project
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#A0A0A0]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[#00D9FF]" />
              </div>
              <p className="mt-3 font-display text-4xl font-bold text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Project Updates */}
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Project Updates
            </h2>
            <Link href="/admin/projects" className="text-xs text-[#00D9FF] hover:underline">
              Manage all
            </Link>
          </div>
          {projects.length === 0 ? (
            <p className="mt-6 text-sm text-[#A0A0A0]">
              No projects created yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/8">
              {projects.slice(0, 5).map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/projects/${p.id}/edit`}
                      className="truncate text-sm font-medium text-white hover:text-[#00D9FF]"
                    >
                      {p.title}
                    </Link>
                    <p className="font-mono text-[11px] text-[#A0A0A0]">
                      {p.category} &bull; {p.is_published ? "Published" : "Draft"}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-[#A0A0A0]">
                    {formatDate(p.updated_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent Contact Messages */}
        <div className="glass-panel rounded-2xl p-6">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[#00D9FF]" />
            <h2 className="font-display text-lg font-semibold text-white">
              Recent Inquiries
            </h2>
          </div>
          {recentMessages.length === 0 ? (
            <p className="mt-6 text-sm text-[#A0A0A0]">
              No messages submitted through the contact form yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/8">
              {recentMessages.map((m) => (
                <li key={m.id} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-white">{m.subject}</p>
                    <span className="text-[11px] text-[#A0A0A0]">
                      {formatDate(m.created_at)}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-[#00D9FF]">
                    {m.name} &lt;{m.email}&gt;
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-[#A0A0A0]">
                    {m.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
