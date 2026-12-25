"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Eye, EyeOff, Plus, Save, Trash2, X } from "lucide-react";
import { SKILL_CATEGORIES } from "@/config/site.config";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { Skill } from "@/types/database";

export function SkillsManager({ initialSkills }: { initialSkills: Skill[] }) {
  const router = useRouter();
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [displayOrder, setDisplayOrder] = useState(initialSkills.length + 1);
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Skill | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory(SKILL_CATEGORIES[0]);
    setDescription("");
    setDisplayOrder(skills.length + 1);
    setIsVisible(true);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setDescription(skill.description);
    setDisplayOrder(skill.display_order);
    setIsVisible(skill.is_visible);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        name: name.trim(),
        category,
        description: description.trim(),
        display_order: Number(displayOrder) || 0,
        is_visible: isVisible,
      };
      if (editingId) {
        const { data, error: err } = await supabase
          .from("skills")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (err) throw err;
        setSkills((prev) =>
          prev
            .map((s) => (s.id === editingId ? data : s))
            .sort((a, b) => a.display_order - b.display_order)
        );
      } else {
        const { data, error: err } = await supabase
          .from("skills")
          .insert(payload)
          .select()
          .single();
        if (err) throw err;
        setSkills((prev) =>
          [...prev, data].sort((a, b) => a.display_order - b.display_order)
        );
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save skill.");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (skill: Skill) => {
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("skills")
      .update({ is_visible: !skill.is_visible })
      .eq("id", skill.id)
      .select()
      .single();
    if (err) {
      setError(err.message);
      return;
    }
    setSkills((prev) => prev.map((s) => (s.id === skill.id ? data : s)));
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("skills").delete().eq("id", deleting.id);
      if (err) throw err;
      setSkills((prev) => prev.filter((s) => s.id !== deleting.id));
      setDeleting(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            {editingId ? "Edit Skill" : "Add New Skill"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs text-[#A0A0A0] hover:text-white">
              <X className="h-3.5 w-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Skill name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          >
            {SKILL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            placeholder="Order"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <label className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-xs text-white">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="accent-[#00D9FF]"
            />
            Visible publicly
          </label>
        </div>

        <textarea
          rows={2}
          placeholder="Short description shown on hover/select"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-4 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
        />

        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1e54e0] disabled:opacity-60"
        >
          {editingId ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {saving ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101014]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-wider text-[#A0A0A0]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Visibility</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {skills.map((skill) => (
              <tr key={skill.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-mono text-xs text-[#A0A0A0]">{skill.display_order}</td>
                <td className="px-4 py-3 font-medium text-white">{skill.name}</td>
                <td className="px-4 py-3 text-xs text-[#d4d4d8]">{skill.category}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleVisibility(skill)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${
                      skill.is_visible
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-white/15 bg-white/5 text-[#A0A0A0]"
                    }`}
                  >
                    {skill.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {skill.is_visible ? "Visible" : "Hidden"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(skill)}
                      className="rounded-lg border border-white/12 p-1.5 text-white hover:border-[#00D9FF]/50"
                      aria-label={`Edit ${skill.name}`}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(skill)}
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                      aria-label={`Delete ${skill.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Skill?"
        description={`Remove "${deleting?.name}" from your portfolio skills?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
