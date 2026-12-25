"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Plus, Save, Trash2, Upload } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadPortfolioImage } from "@/lib/storage";
import { profileSchema } from "@/lib/validation";
import type { Profile } from "@/types/database";

export function ProfileForm({ initialProfile }: { initialProfile: Profile | null }) {
  const router = useRouter();
  const [name, setName] = useState(initialProfile?.name ?? "Subinesh K.");
  const [headline, setHeadline] = useState(initialProfile?.headline ?? "ENGINEERING THE FUTURE.");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [phone, setPhone] = useState(initialProfile?.phone ?? "+91 7708210548");
  const [email, setEmail] = useState(initialProfile?.email ?? "");
  const [profileImage, setProfileImage] = useState(
    initialProfile?.profile_image ?? "/images/subinesh-portrait.jpg"
  );
  const [githubUrl, setGithubUrl] = useState(initialProfile?.github_url ?? "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile?.linkedin_url ?? "");
  const [instagramUrl, setInstagramUrl] = useState(initialProfile?.instagram_url ?? "");
  const [otherLinks, setOtherLinks] = useState<Array<{ label: string; url: string }>>(
    Array.isArray(initialProfile?.other_links) ? initialProfile!.other_links! : []
  );

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);
    try {
      const { publicUrl } = await uploadPortfolioImage(file, "profile-assets", "avatar");
      setProfileImage(publicUrl);
      setFeedback({ type: "success", text: "Photo uploaded. Click Save Profile to publish." });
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsed = profileSchema.safeParse({
      name,
      headline,
      bio,
      phone,
      email,
      profile_image: profileImage,
      github_url: githubUrl,
      linkedin_url: linkedinUrl,
      instagram_url: instagramUrl,
      other_links: otherLinks.filter((l) => l.label.trim() && l.url.trim()),
    });

    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat().join(" ");
      setFeedback({ type: "error", text: msg || "Please verify profile fields." });
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const result = initialProfile?.id
        ? await supabase
            .from("profiles")
            .update(parsed.data)
            .eq("id", initialProfile.id)
        : await supabase.from("profiles").insert(parsed.data);

      if (result.error) throw result.error;
      setFeedback({ type: "success", text: "Profile updated and live on your portfolio." });
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/35 bg-rose-500/10 text-rose-200"
          }`}
        >
          {feedback.type === "success" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {feedback.text}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="h-28 w-24 overflow-hidden rounded-2xl border border-white/15 bg-[#050505]">
            <img
              src={profileImage || "/images/subinesh-portrait.jpg"}
              alt="Profile preview"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="space-y-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#00D9FF]/45 bg-[#2563FF]/15 px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563FF]/30">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : "Change Profile Photo"}
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
            <p className="text-xs text-[#A0A0A0]">
              JPG, JPEG, PNG, or WebP. Preserves your exact portrait without modification.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Hero Headline
            </label>
            <input
              type="text"
              required
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Professional Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Leave blank until ready"
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5">
          <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
            Short Bio / Introduction
          </label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white">
          Social &amp; Profile Links
        </h2>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              GitHub URL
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
              LinkedIn URL
            </label>
            <input
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Instagram URL
            </label>
            <input
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://instagram.com/..."
              className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]">
              Additional Profiles
            </p>
            <button
              type="button"
              onClick={() => setOtherLinks((prev) => [...prev, { label: "", url: "" }])}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#00D9FF]/50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </div>
          <div className="mt-3 space-y-2.5">
            {otherLinks.map((link, idx) => (
              <div key={idx} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Portfolio, Kaggle)"
                  value={link.label}
                  onChange={(e) =>
                    setOtherLinks((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, label: e.target.value } : l))
                    )
                  }
                  className="w-48 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#00D9FF] focus:outline-none"
                />
                <input
                  type="url"
                  placeholder="https://..."
                  value={link.url}
                  onChange={(e) =>
                    setOtherLinks((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, url: e.target.value } : l))
                    )
                  }
                  className="flex-1 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-xs text-white focus:border-[#00D9FF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setOtherLinks((prev) => prev.filter((_, i) => i !== idx))}
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving || uploading}
        className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#1e54e0] disabled:opacity-60"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
