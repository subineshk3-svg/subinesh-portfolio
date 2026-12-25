"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { EducationItem } from "@/types/database";

export function EducationManager({ initialItems }: { initialItems: EducationItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState<EducationItem[]>(initialItems);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [institution, setInstitution] = useState("");
  const [qualification, setQualification] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [displayOrder, setDisplayOrder] = useState(initialItems.length + 1);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<EducationItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setInstitution("");
    setQualification("");
    setDescription("");
    setStartDate("");
    setEndDate("");
    setDisplayOrder(items.length + 1);
  };

  const startEdit = (item: EducationItem) => {
    setEditingId(item.id);
    setInstitution(item.institution);
    setQualification(item.qualification);
    setDescription(item.description);
    setStartDate(item.start_date);
    setEndDate(item.end_date);
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const payload = {
        institution: institution.trim(),
        qualification: qualification.trim(),
        description: description.trim(),
        start_date: startDate.trim(),
        end_date: endDate.trim(),
        display_order: Number(displayOrder) || 0,
      };
      if (editingId) {
        const { data, error: err } = await supabase
          .from("education")
          .update(payload)
          .eq("id", editingId)
          .select()
          .single();
        if (err) throw err;
        setItems((prev) =>
          prev
            .map((i) => (i.id === editingId ? data : i))
            .sort((a, b) => a.display_order - b.display_order)
        );
      } else {
        const { data, error: err } = await supabase
          .from("education")
          .insert(payload)
          .select()
          .single();
        if (err) throw err;
        setItems((prev) =>
          [...prev, data].sort((a, b) => a.display_order - b.display_order)
        );
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save education entry.");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { error: err } = await supabase.from("education").delete().eq("id", deleting.id);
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
            {editingId ? "Edit Education" : "Add Education"}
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

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Qualification (e.g., BE Electronics and Communication Engineering)"
            value={qualification}
            onChange={(e) => setQualification(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <input
            type="text"
            required
            placeholder="Institution"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Start Date (optional)"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="End Date (optional)"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Order"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="rounded-xl border border-white/12 bg-[#050505] px-4 py-2.5 text-sm text-white focus:border-[#00D9FF] focus:outline-none"
            />
          </div>
        </div>

        <textarea
          rows={3}
          placeholder="Description of academic focus"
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
          {saving ? "Saving..." : editingId ? "Update Education" : "Add Education"}
        </button>
      </form>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#101014] p-5 sm:flex-row sm:items-center"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#00D9FF]">
                #{item.display_order} &bull; {item.institution}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-white">
                {item.qualification}
              </h3>
              <p className="mt-1 text-xs text-[#A0A0A0]">{item.description}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/12 px-3 py-1.5 text-xs text-white hover:border-[#00D9FF]/50"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleting(item)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete Education Entry?"
        description={`Remove "${deleting?.qualification}" from your academic timeline?`}
        loading={saving}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
