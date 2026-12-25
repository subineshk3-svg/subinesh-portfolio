"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { createClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";
import { siteConfig } from "@/config/site.config";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setupRequired = searchParams.get("setup") === "required";
  const unauthorized = searchParams.get("error") === "unauthorized";
  const nextPath = searchParams.get("next") || "/admin";
  const configured = isSupabaseBrowserConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    unauthorized
      ? "This account is not authorized as an administrator. Add your user ID to public.admin_users in Supabase."
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError("Supabase environment variables are not configured yet.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const { data: adminRow, error: adminErr } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminErr || !adminRow) {
        await supabase.auth.signOut();
        setError(
          "Access denied: your account is not listed in public.admin_users."
        );
        setLoading(false);
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Unexpected authentication error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-4 py-12">
      <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-30" />
      <div className="pointer-events-none absolute h-[460px] w-[460px] rounded-full bg-[#2563FF]/15 blur-[140px]" />

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs text-[#A0A0A0] transition hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Public Portfolio
        </Link>

        <div className="glass-panel-strong rounded-3xl p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#00D9FF]/40 bg-[#050505] font-display text-base font-bold text-white">
              {siteConfig.brandLogo}
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold text-white">
                Administrator Sign In
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00D9FF]">
                Private Portfolio Console
              </p>
            </div>
          </div>

          {(setupRequired || !configured) && (
            <div className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
              <p className="font-semibold text-amber-100">
                Supabase Configuration Required
              </p>
              <p className="mt-1.5">
                Copy <code className="font-mono">.env.example</code> to{" "}
                <code className="font-mono">.env.local</code>, add your Supabase
                URL and anon key, run{" "}
                <code className="font-mono">
                  supabase/migrations/001_initial_schema.sql
                </code>
                , and add your admin user UUID to{" "}
                <code className="font-mono">public.admin_users</code>.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yourdomain.com"
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[11px] uppercase tracking-wider text-[#A0A0A0]"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !configured}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2563FF] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_24px_rgba(37,99,255,0.4)] transition hover:bg-[#1e54e0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {loading ? "Authenticating..." : "Sign In Securely"}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-2 border-t border-white/10 pt-5 text-[11px] text-[#A0A0A0]">
            <ShieldCheck className="h-4 w-4 text-[#00D9FF]" />
            Protected by Supabase Auth &amp; PostgreSQL Row Level Security.
          </div>
        </div>
      </div>
    </main>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505]" />}>
      <LoginForm />
    </Suspense>
  );
}
