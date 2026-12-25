import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#050505] px-6 text-center">
      <div className="pointer-events-none absolute inset-0 bg-cyber-grid opacity-30" />
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[#2563FF]/15 blur-[120px]" />
      <div className="relative z-10 max-w-lg">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#00D9FF]">
          Error 404
        </p>
        <h1 className="mt-4 font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">
          Signal Not Found
        </h1>
        <p className="mt-4 text-base text-[#A0A0A0]">
          The page or project you requested does not exist or is no longer publicly accessible.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#2563FF] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1e54e0]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white transition hover:border-[#00D9FF]/60 hover:text-[#00D9FF]"
          >
            Browse Projects
          </Link>
        </div>
      </div>
    </main>
  );
}
