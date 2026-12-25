"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
  Phone,
  Send,
  AlertCircle,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { safeUrl } from "@/lib/utils";
import type { Profile, ResolvedSiteSettings } from "@/types/database";

export function ContactSection({
  profile,
  settings,
}: {
  profile: Profile;
  settings: ResolvedSiteSettings;
}) {
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleCopyPhone = async () => {
    if (!profile.phone) return;
    try {
      await navigator.clipboard.writeText(profile.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored gracefully
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Please check your details and try again.",
        });
      } else {
        setFeedback({
          type: "success",
          text: data.message || "Your message has been sent.",
        });
        setForm({ name: "", email: "", subject: "", message: "", website: "" });
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while sending message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const socialLinks = [
    { label: "GitHub", href: safeUrl(profile.github_url), icon: Github },
    { label: "LinkedIn", href: safeUrl(profile.linkedin_url), icon: Linkedin },
    { label: "Instagram", href: safeUrl(profile.instagram_url), icon: Instagram },
  ].filter((item): item is { label: string; href: string; icon: typeof Github } => Boolean(item.href));

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#050505] py-28 sm:py-36"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#2563FF]/35 to-transparent" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563FF]/10 blur-[150px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left info column */}
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-[#00D9FF]">
              07 &bull; Let&apos;s Build The Future
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {settings.contactHeading}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#A0A0A0]">
              {settings.contactDescription}
            </p>

            <div className="mt-10 space-y-4">
              {/* Phone card with Copy action */}
              {profile.phone && (
                <div className="glass-panel flex items-center justify-between gap-4 rounded-2xl p-4">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D9FF]/30 bg-[#2563FF]/12 text-[#00D9FF]">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A0A0A0]">
                        Phone
                      </p>
                      <a
                        href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                        className="font-display text-base font-medium text-white hover:text-[#00D9FF]"
                      >
                        {profile.phone}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-[#d4d4d8] transition hover:border-[#00D9FF]/60 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Email button (shown only if configured) */}
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="glass-panel flex items-center gap-3.5 rounded-2xl p-4 transition hover:border-[#00D9FF]/45"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#00D9FF]/30 bg-[#2563FF]/12 text-[#00D9FF]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#A0A0A0]">
                      Email
                    </p>
                    <p className="font-display text-base font-medium text-white">
                      {profile.email}
                    </p>
                  </div>
                </a>
              )}

              {/* Social links (shown only when configured in config/admin) */}
              {(socialLinks.length > 0 || (profile.other_links && profile.other_links.length > 0)) && (
                <div className="pt-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#A0A0A0]">
                    Social &amp; Profiles
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2.5">
                    {socialLinks.map((social) => {
                      const Icon = social.icon;
                      return (
                        <a
                          key={social.label}
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#101014] px-4 py-2 text-xs font-medium text-white transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {social.label}
                        </a>
                      );
                    })}
                    {profile.other_links?.map((link) => {
                      const valid = safeUrl(link.url);
                      if (!valid) return null;
                      return (
                        <a
                          key={link.label}
                          href={valid}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-[#101014] px-4 py-2 text-xs font-medium text-white transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          {link.label}
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="glass-panel rounded-3xl p-6 sm:p-8"
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Your full name"
                    className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505]/80 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505]/80 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-subject"
                  className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Collaboration, project idea, or inquiry"
                  className="mt-2 w-full rounded-xl border border-white/12 bg-[#050505]/80 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              <div className="mt-5">
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-[11px] uppercase tracking-[0.2em] text-[#A0A0A0]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Tell me about what you're building or exploring..."
                  className="mt-2 w-full resize-none rounded-xl border border-white/12 bg-[#050505]/80 px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-[#00D9FF] focus:outline-none"
                />
              </div>

              {/* Honeypot field */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                className="hidden"
                aria-hidden="true"
              />

              {feedback && (
                <div
                  role="status"
                  className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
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

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2563FF] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_0_28px_rgba(37,99,255,0.4)] transition hover:bg-[#1e54e0] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
