import React from "react";
import { MediaManager } from "@/components/admin/MediaManager";
import { requireAdminPage } from "@/lib/supabase/admin-auth";
import type { SupabaseClient } from "@supabase/supabase-js";

async function listRecursive(
  supabase: SupabaseClient,
  bucket: "project-assets" | "profile-assets",
  prefix = ""
): Promise<Array<{ name: string; path: string }>> {
  const { data } = await supabase.storage.from(bucket).list(prefix, { limit: 100 });
  if (!data) return [];

  const results: Array<{ name: string; path: string }> = [];
  for (const item of data) {
    const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id === null) {
      const nested = await listRecursive(supabase, bucket, fullPath);
      results.push(...nested);
    } else if (item.name !== ".emptyFolderPlaceholder") {
      results.push({ name: item.name, path: fullPath });
    }
  }
  return results;
}

export default async function AdminMediaPage() {
  const { supabase } = await requireAdminPage();

  const [projectFiles, profileFiles, projectsRes, profileRes] = await Promise.all([
    listRecursive(supabase, "project-assets"),
    listRecursive(supabase, "profile-assets"),
    supabase.from("projects").select("title, cover_image, screenshots"),
    supabase.from("profiles").select("profile_image").limit(1).maybeSingle(),
  ]);

  const usageMap = new Map<string, string[]>();
  const register = (url: string | null | undefined, label: string) => {
    if (!url) return;
    const prev = usageMap.get(url) || [];
    if (!prev.includes(label)) prev.push(label);
    usageMap.set(url, prev);
  };

  for (const p of projectsRes.data || []) {
    register(p.cover_image, p.title);
    if (Array.isArray(p.screenshots)) {
      p.screenshots.forEach((s: string) => register(s, p.title));
    }
  }
  register(profileRes.data?.profile_image, "Profile Photo");

  const assets = [
    ...projectFiles.map((f) => {
      const { data } = supabase.storage.from("project-assets").getPublicUrl(f.path);
      return {
        name: f.name,
        path: f.path,
        bucket: "project-assets" as const,
        publicUrl: data.publicUrl,
        usedBy: usageMap.get(data.publicUrl) || [],
      };
    }),
    ...profileFiles.map((f) => {
      const { data } = supabase.storage.from("profile-assets").getPublicUrl(f.path);
      return {
        name: f.name,
        path: f.path,
        bucket: "profile-assets" as const,
        publicUrl: data.publicUrl,
        usedBy: usageMap.get(data.publicUrl) || [],
      };
    }),
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#00D9FF]">
          Asset Storage
        </p>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-[#A0A0A0]">
          Upload, preview, inspect project usage, copy URLs, or remove stored images.
        </p>
      </div>
      <MediaManager initialAssets={assets} />
    </div>
  );
}
