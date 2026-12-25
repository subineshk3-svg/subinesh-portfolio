"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Eye, EyeOff, Plus, Save, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { InterestItem } from "@/types/database";

export function InterestsManager({ initialItems }: { initialItems: InterestItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState<InterestItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Frontier");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<InterestItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setCategory("Frontier");
    setDescription("");
    setIsVisible(true);
  };

  const startEdit = (item: InterestItem) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setDescription(item.description);
    setIsVisible(item.is_visible);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        title: title.trim(),
        category: category.trim() || "General",
        description: description.trim(),
        is_visible: isVisible,
      };
      if (editingId) {
        const { data, error: err } = await supabase
          .from("interests")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (err) throw err;
        setItems((prev) => prev.map((i) => (i.id === editingId ? data : i)));
      } else {
        const { data, error: err } = await supabase
          .from("interests")
          .insert(payload)
          .select()
          .single();
        if (err) throw err;
        setItems((prev) => [...prev, data]);
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save interest.");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item: InterestItem) => {
    const supabase = createClient();
    const { data, error: err } = await supabase
      .from("interests")
      .update({ is_visible: !item.is_visible })
      .eq("id", item.id)
      .select()
      .single();
    if (err) {
      setError(err.message);
      return;
    }
    setItems((prev) => prev.map((i) => (i.id === item.id ? data : i)));
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("interests").delete().eq("id", deleting.id);
      if (err) throw err;
      setItems((prev) => prev.filter((i) => i.id !== deleting.id));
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
            {editingId ? "Edit Interest" : "Add Interest"}
          </h2>
          {editingId && (
            <button type="button" onClick={resetForm} className="inline-flex items-center gap-1 text-xs text-[#A0A0A0] hover:text-white">
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          )}
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-xs text-rose-200">
            {error}
          </p>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Interest title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Category (e.g. Hardware, Intelligence)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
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
          placeholder="Short description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-4 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
        />

        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#1e54e0]"
        >
          {editingId ? <Save className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {saving ? "Saving..." : editingId ? "Update Interest" : "Add Interest"}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="rounded-2xl border border-white/10 bg-[#101014] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#00D9FF]">
                {item.category}
              </span>
              <button
                type="button"
                onClick={() => toggleVisibility(item)}
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${
                  item.is_visible
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-white/15 bg-white/5 text-[#A0A0A0]"
                }`}
              >
                {item.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {item.is_visible ? "Visible" : "Hidden"}
              </button>
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold text-white">
              {item.title}
            </h3>
            <p className="mt-1 text-xs text-[#A0A0A0]">{item.description}</p>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="rounded-lg border border-white/12 px-2.5 py-1 text-xs text-white"
              >
                <Edit3 className="mr-1 inline h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleting(item)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300"
              >
                <Trash2 className="mr-1 inline h-3 w-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Interest?"
        description={`Remove "${deleting?.title}"?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
