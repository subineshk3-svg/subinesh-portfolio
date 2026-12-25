"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from "@/config/site.config";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/types/database";

const PAGE_SIZE = 10;

export function ProjectsTable({ initialProjects }: { initialProjects: Project[] }) {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "title">("newest");
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (q && !`${p.title} ${p.category} ${p.slug}`.toLowerCase().includes(q)) {
        return false;
      }
      if (categoryFilter !== "All" && p.category !== categoryFilter) return false;
      if (statusFilter === "Published" && !p.is_published) return false;
      if (statusFilter === "Draft" && p.is_published) return false;
      if (
        statusFilter !== "All" &&
        statusFilter !== "Published" &&
        statusFilter !== "Draft" &&
        p.status !== statusFilter
      ) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortOrder === "title") return a.title.localeCompare(b.title);
      const diff =
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      return sortOrder === "newest" ? diff : -diff;
    });

    return list;
  }, [projects, search, categoryFilter, statusFilter, sortOrder]);

  const totalPages = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const quickPatch = async (project: Project, patch: Partial<Project>) => {
    setError(null);
    setBusyId(project.id);
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? data.project : p))
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update project.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setError(null);
    setBusyId(deleting.id);
    try {
      const res = await fetch(`/api/admin/projects/${deleting.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setProjects((prev) => prev.filter((p) => p.id !== deleting.id));
      setDeleting(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A0A0A0]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search projects..."
              className="w-full rounded-xl border border-white/12 bg-[#101014] py-2.5 pl-10 pr-4 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/12 bg-[#101014] px-3 py-2.5 text-xs text-white focus:border-[#00D9FF] focus:outline-none"
          >
            <option value="All">All Categories</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/12 bg-[#101014] px-3 py-2.5 text-xs text-white focus:border-[#00D9FF] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft / Unpublished</option>
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as "newest" | "oldest" | "title")
            }
            className="rounded-xl border border-white/12 bg-[#101014] px-3 py-2.5 text-xs text-white focus:border-[#00D9FF] focus:outline-none"
          >
            <option value="newest">Recently Updated</option>
            <option value="oldest">Oldest First</option>
            <option value="title">Title A-Z</option>
          </select>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#1e54e0]"
        >
          <Plus className="h-4 w-4" />
          Add New Project
        </Link>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101014]">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-white/10 bg-white/[0.02] font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
            <tr>
              <th className="px-5 py-3.5">Project</th>
              <th className="px-4 py-3.5">Category</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Visibility</th>
              <th className="px-4 py-3.5">Featured</th>
              <th className="px-4 py-3.5">Updated</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {pageItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center text-[#A0A0A0]">
                  {projects.length === 0
                    ? "No projects created yet. Click \"Add New Project\" to publish your first project."
                    : "No projects match your current filters."}
                </td>
              </tr>
            ) : (
              pageItems.map((project) => (
                <tr key={project.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#050505]">
                        {project.cover_image ? (
                          <img
                            src={project.cover_image}
                            alt={project.title}
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">
                          {project.title}
                        </p>
                        <p className="truncate font-mono text-[11px] text-[#A0A0A0]">
                          /{project.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#d4d4d8]">
                    {project.category}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full border border-white/12 px-2.5 py-1 text-[11px] text-[#d4d4d8]">
                      {project.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      disabled={busyId === project.id}
                      onClick={() =>
                        quickPatch(project, { is_published: !project.is_published })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                        project.is_published
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : "border-white/15 bg-white/5 text-[#A0A0A0]"
                      }`}
                    >
                      {project.is_published ? (
                        <>
                          <Eye className="h-3 w-3" /> Published
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" /> Draft
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      disabled={busyId === project.id}
                      onClick={() =>
                        quickPatch(project, { is_featured: !project.is_featured })
                      }
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        project.is_featured
                          ? "border-[#2563FF]/60 bg-[#2563FF]/20 text-[#00D9FF]"
                          : "border-white/10 text-[#A0A0A0] hover:text-white"
                      }`}
                      aria-label="Toggle featured"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          project.is_featured ? "fill-current" : ""
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#A0A0A0]">
                    {formatDate(project.updated_at)}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/projects/${project.id}/edit`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-white hover:border-[#00D9FF]/60"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleting(project)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
          <span>
            Page {currentPage} of {totalPages} ({filtered.length} total)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-3 py-1.5 text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-3 py-1.5 text-white disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Project Permanently?"
        description={`This will permanently remove "${deleting?.title}" from the database and delete any unreferenced images from storage. This action cannot be undone.`}
        confirmLabel="Delete Project"
        loading={Boolean(busyId)}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
