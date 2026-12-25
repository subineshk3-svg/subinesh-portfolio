"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from "@/config/site.config";
import { uploadPortfolioImage } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import type { Project } from "@/types/database";

export function ProjectForm({ initialProject }: { initialProject?: Project }) {
  const router = useRouter();
  const isEditing = Boolean(initialProject);

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [slug, setSlug] = useState(initialProject?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [shortDescription, setShortDescription] = useState(
    initialProject?.short_description ?? ""
  );
  const [fullDescription, setFullDescription] = useState(
    initialProject?.full_description ?? ""
  );
  const [problemStatement, setProblemStatement] = useState(
    initialProject?.problem_statement ?? ""
  );
  const [solution, setSolution] = useState(initialProject?.solution ?? "");
  const [techInput, setTechInput] = useState("");
  const [technologies, setTechnologies] = useState<string[]>(
    initialProject?.technologies ?? []
  );
  const [category, setCategory] = useState(
    initialProject?.category ?? PROJECT_CATEGORIES[0]
  );
  const [coverImage, setCoverImage] = useState(initialProject?.cover_image ?? "");
  const [screenshots, setScreenshots] = useState<string[]>(
    initialProject?.screenshots ?? []
  );
  const [githubUrl, setGithubUrl] = useState(initialProject?.github_url ?? "");
  const [demoUrl, setDemoUrl] = useState(initialProject?.demo_url ?? "");
  const [videoUrl, setVideoUrl] = useState(initialProject?.video_url ?? "");
  const [status, setStatus] = useState(initialProject?.status ?? "In Progress");
  const [createdAt, setCreatedAt] = useState(
    initialProject?.created_at
      ? new Date(initialProject.created_at).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10)
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProject?.is_featured ?? false
  );
  const [isPublished, setIsPublished] = useState(
    initialProject?.is_published ?? false
  );

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingShots, setUploadingShots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const addTech = () => {
    const items = techInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    setTechnologies((prev) => Array.from(new Set([...prev, ...items])));
    setTechInput("");
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploadingCover(true);
    try {
      const folder = slug || slugify(title) || "covers";
      const { publicUrl } = await uploadPortfolioImage(file, "project-assets", folder);
      setCoverImage(publicUrl);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Cover image upload failed.",
      });
    } finally {
      setUploadingCover(false);
      e.target.value = "";
    }
  };

  const handleScreenshotsUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setFeedback(null);
    setUploadingShots(true);
    try {
      const folder = slug || slugify(title) || "screenshots";
      const uploaded: string[] = [];
      for (const file of files) {
        const { publicUrl } = await uploadPortfolioImage(
          file,
          "project-assets",
          `${folder}/shots`
        );
        uploaded.push(publicUrl);
      }
      setScreenshots((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Screenshot upload failed.",
      });
    } finally {
      setUploadingShots(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);

    const payload = {
      title,
      slug: slug || slugify(title),
      short_description: shortDescription,
      full_description: fullDescription,
      problem_statement: problemStatement,
      solution,
      technologies,
      category,
      cover_image: coverImage,
      screenshots,
      github_url: githubUrl,
      demo_url: demoUrl,
      video_url: videoUrl,
      status,
      is_featured: isFeatured,
      is_published: isPublished,
      created_at: createdAt ? `${createdAt}T00:00:00.000Z` : undefined,
    };

    try {
      const endpoint = isEditing
        ? `/api/admin/projects/${initialProject!.id}`
        : "/api/admin/projects";
      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data.details
          ? Object.values(data.details).flat().join(" ")
          : "";
        setFeedback({
          type: "error",
          text: firstFieldErr || data.error || "Unable to save project.",
        });
        setSaving(false);
        return;
      }

      setFeedback({
        type: "success",
        text: isEditing
          ? "Project updated successfully."
          : "Project created successfully.",
      });
      router.push("/admin/projects");
      router.refresh();
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while saving project.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Core Information */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">
          Core Details
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., Smart Sensor Node"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              placeholder="smart-sensor-node"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 font-mono text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
              >
                {PROJECT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
                Creation Date
              </label>
              <input
                type="date"
                value={createdAt}
                onChange={(e) => setCreatedAt(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Short Description *
          </label>
          <textarea
            required
            rows={2}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder="Concise summary displayed on project cards..."
            className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Problem Statement
            </label>
            <textarea
              rows={4}
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              placeholder="What challenge does this project address?"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Proposed Solution
            </label>
            <textarea
              rows={4}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="How does your architecture solve it?"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Full Description
          </label>
          <textarea
            rows={6}
            value={fullDescription}
            onChange={(e) => setFullDescription(e.target.value)}
            placeholder="Detailed technical explanation, architecture decisions, outcomes..."
            className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
        </div>
      </div>

      {/* Technologies & Links */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">
          Technologies &amp; Links
        </h2>

        <div className="mt-5">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Technologies Used (comma-separated or click Add)
          </label>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addTech();
                }
              }}
              placeholder="React, ESP32, Python..."
              className="flex-1 rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
            <button
              type="button"
              onClick={addTech}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#00D9FF]/40 bg-[#2563FF]/15 px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2563FF]/30"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
          {technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {technologies.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-xs text-white"
                >
                  {tech}
                  <button
                    type="button"
                    onClick={() =>
                      setTechnologies((prev) => prev.filter((t) => t !== tech))
                    }
                    className="text-[#A0A0A0] hover:text-rose-400"
                    aria-label={`Remove ${tech}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              GitHub Repository URL
            </label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Live Demo URL
            </label>
            <input
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://..."
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Video URL (YouTube/Vimeo/MP4)
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Media Uploads */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">
          Cover Image &amp; Screenshots
        </h2>
        <p className="mt-1 text-xs text-[#A0A0A0]">
          Supports JPG, JPEG, PNG, and WebP. Images are optimized to WebP before
          uploading to Supabase Storage.
        </p>

        {/* Cover Image */}
        <div className="mt-6">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Cover Image
          </p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
            {coverImage ? (
              <div className="relative h-36 w-60 overflow-hidden rounded-2xl border border-white/15 bg-[#050505]">
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCoverImage("")}
                  className="absolute right-2 top-2 rounded-full bg-black/75 p-1.5 text-white hover:bg-rose-600"
                  aria-label="Remove cover image"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex h-36 w-60 items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#050505] text-[#A0A0A0]">
                <ImagePlus className="h-6 w-6" />
              </div>
            )}

            <div className="space-y-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#00D9FF]/45 bg-[#2563FF]/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2563FF]/30">
                <Upload className="h-4 w-4" />
                {uploadingCover ? "Uploading..." : coverImage ? "Replace Cover" : "Upload Cover"}
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleCoverUpload}
                  disabled={uploadingCover}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="Or paste image URL..."
                className="block w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#00D9FF] focus:outline-none sm:w-72"
              />
            </div>
          </div>
        </div>

        {/* Multiple Screenshots */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Screenshots ({screenshots.length})
            </p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-[#00D9FF]/50">
              <Upload className="h-3.5 w-3.5" />
              {uploadingShots ? "Uploading..." : "Add Screenshots"}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleScreenshotsUpload}
                disabled={uploadingShots}
                className="hidden"
              />
            </label>
          </div>

          {screenshots.length > 0 && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {screenshots.map((shot, idx) => (
                <div
                  key={`${shot}-${idx}`}
                  className="group relative aspect-video overflow-hidden rounded-xl border border-white/12 bg-[#050505]"
                >
                  <img
                    src={shot}
                    alt={`Screenshot ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setScreenshots((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute right-2 top-2 rounded-full bg-black/80 p-1.5 text-white opacity-90 hover:bg-rose-600"
                    aria-label="Remove screenshot"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Visibility & Submit */}
      <div className="glass-panel flex flex-col gap-6 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex flex-wrap gap-6">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-white">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#00D9FF]"
            />
            <span>
              <strong>Published</strong>
              <span className="block text-xs text-[#A0A0A0]">
                {isPublished ? "Visible publicly" : "Saved as draft"}
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-white">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#2563FF]"
            />
            <span>
              <strong>Featured</strong>
              <span className="block text-xs text-[#A0A0A0]">
                Highlight on portfolio
              </span>
            </span>
          </label>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-full border border-white/15 px-5 py-2.5 text-xs font-medium text-[#d4d4d8] hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploadingCover || uploadingShots}
            className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-white shadow-[0_0_24px_rgba(37,99,255,0.4)] transition hover:bg-[#1e54e0] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving
              ? "Saving..."
              : isEditing
              ? "Update Project"
              : isPublished
              ? "Publish Project"
              : "Save Draft"}
          </button>
        </div>
      </div>
    </form>
  );
}
