"use client";

import React, { useState } from "react";
import { CheckCircle2, Copy, Trash2, Upload, AlertCircle } from "lucide-react";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { uploadPortfolioImage } from "@/lib/storage";

interface AssetItem {
  name: string;
  path: string;
  bucket: "project-assets" | "profile-assets";
  publicUrl: string;
  usedBy: string[];
}

export function MediaManager({ initialAssets }: { initialAssets: AssetItem[] }) {
  const [assets, setAssets] = useState<AssetItem[]>(initialAssets);
  const [bucket, setBucket] = useState<"project-assets" | "profile-assets">("project-assets");
  const [uploading, setUploading] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AssetItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setFeedback(null);
    try {
      const added: AssetItem[] = [];
      for (const file of files) {
        const { publicUrl, path } = await uploadPortfolioImage(file, bucket, "library");
        added.push({
          name: path.split("/").pop() || path,
          path,
          bucket,
          publicUrl,
          usedBy: [],
        });
      }
      setAssets((prev) => [...added, ...prev]);
      setFeedback({ type: "success", text: `Uploaded ${added.length} image(s).` });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleCopy = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 1800);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bucket: deleting.bucket, path: deleting.path }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete asset.");
      setAssets((prev) => prev.filter((a) => !(a.bucket === deleting.bucket && a.path === deleting.path)));
      setDeleting(null);
      setFeedback({ type: "success", text: "Image deleted from storage." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Delete failed.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-white/10 bg-[#101014] p-1">
          {(["project-assets", "profile-assets"] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBucket(b)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs transition ${
                bucket === b ? "bg-[#2563FF] text-white" : "text-[#A0A0A0] hover:text-white"
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1e54e0]">
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading..." : `Upload to ${bucket}`}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {feedback.text}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {assets
          .filter((a) => a.bucket === bucket)
          .map((asset) => (
            <div
              key={`${asset.bucket}/${asset.path}`}
              className="overflow-hidden rounded-2xl border border-white/10 bg-[#101014]"
            >
              <div className="aspect-video w-full bg-[#050505]">
                <img
                  src={asset.publicUrl}
                  alt={asset.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4">
                <p className="truncate font-mono text-xs text-white">
                  {asset.name}
                </p>
                <p className="mt-1 truncate text-[11px] text-[#A0A0A0]">
                  {asset.usedBy.length > 0
                    ? `Used by: ${asset.usedBy.join(", ")}`
                    : "Not currently linked"}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(asset.publicUrl)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-[#d4d4d8] hover:border-[#00D9FF]/50"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedUrl === asset.publicUrl ? "Copied!" : "Copy URL"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(asset)}
                    className="inline-flex items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    aria-label={`Delete ${asset.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
      </div>

      {assets.filter((a) => a.bucket === bucket).length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#101014]/60 p-12 text-center text-sm text-[#A0A0A0]">
          No images uploaded to <span className="font-mono text-white">{bucket}</span> yet.
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Storage Asset?"
        description={`Delete "${deleting?.name}" permanently from ${deleting?.bucket}?${
          deleting && deleting.usedBy.length > 0
            ? ` Warning: currently used by ${deleting.usedBy.join(", ")}.`
            : ""
        }`}
        loading={busy}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
