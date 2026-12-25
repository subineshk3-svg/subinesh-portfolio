import React from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site.config";

export function Footer() {
  return (
    <footer className="border-t border-white/8 bg-[#050505] py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#00D9FF]/40 bg-[#101014] font-display text-xs font-bold text-white">
              {siteConfig.brandLogo}
            </span>
            <span className="font-display text-sm font-semibold tracking-[0.16em] text-white">
              {siteConfig.name.toUpperCase()}
            </span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-[#A0A0A0]">
            {siteConfig.footerTagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-[#A0A0A0]">
          <Link href="/#about" className="hover:text-white">
            About
          </Link>
          <Link href="/projects" className="hover:text-white">
            Projects
          </Link>
          <Link href="/contact" className="hover:text-white">
            Contact
          </Link>
          <span className="text-white/30">&copy; {new Date().getFullYear()} {siteConfig.name}</span>
        </div>
      </div>
    </footer>
  );
}
