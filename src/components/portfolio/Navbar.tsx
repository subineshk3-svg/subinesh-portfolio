"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import type { SectionVisibility } from "@/types/database";

const NAV_ITEMS: Array<{ id: keyof SectionVisibility; label: string; href: string }> = [
  { id: "hero", label: "Home", href: "/#home" },
  { id: "about", label: "About", href: "/#about" },
  { id: "skills", label: "Skills", href: "/#skills" },
  { id: "projects", label: "Projects", href: "/#projects" },
  { id: "education", label: "Education", href: "/#education" },
  { id: "interests", label: "Interests", href: "/#interests" },
  { id: "contact", label: "Contact", href: "/#contact" },
];

export function Navbar({
  visibility = siteConfig.sectionVisibility,
}: {
  visibility?: SectionVisibility;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => visibility[item.id] !== false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) {
      if (pathname.startsWith("/projects")) setActiveId("projects");
      else if (pathname.startsWith("/contact")) setActiveId("contact");
      return;
    }

    const sectionIds = ["home", "about", "skills", "projects", "education", "interests", "journey", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          const id = visible[0].target.id;
          setActiveId(id === "journey" ? "interests" : id);
        }
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isHome, pathname]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof NAV_ITEMS)[number]
  ) => {
    const targetId = item.id === "hero" ? "home" : item.id;
    if (isHome) {
      const el = document.getElementById(targetId);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveId(targetId);
        setMobileOpen(false);
      }
    } else {
      setMobileOpen(false);
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Primary navigation"
          className={`flex items-center justify-between rounded-full px-5 py-2.5 transition-all duration-300 ${
            scrolled
              ? "glass-panel-strong shadow-[0_12px_40px_rgba(0,0,0,0.55)]"
              : "bg-transparent border border-transparent"
          }`}
        >
          {/* Brand Logo */}
          <Link
            href={isHome ? "#home" : "/"}
            className="group flex items-center gap-2.5 focus:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#00D9FF]/40 bg-[#101014] font-display text-sm font-bold tracking-wider text-white shadow-[0_0_20px_rgba(37,99,255,0.28)] transition group-hover:border-[#00D9FF] group-hover:shadow-[0_0_24px_rgba(0,217,255,0.45)]">
              {siteConfig.brandLogo}
            </span>
            <span className="hidden font-display text-sm font-medium tracking-[0.18em] text-white/90 sm:inline">
              SUBINESH K.
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 md:flex">
            {visibleItems.map((item) => {
              const sectionKey = item.id === "hero" ? "home" : item.id;
              const isActive = activeId === sectionKey;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item)}
                    className={`relative rounded-full px-3.5 py-2 text-xs font-medium tracking-wide transition-colors ${
                      isActive ? "text-white" : "text-[#A0A0A0] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-full border border-[#00D9FF]/35 bg-[#2563FF]/15"
                      />
                    )}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Right action / Mobile toggle */}
          <div className="flex items-center gap-2">
            <Link
              href={isHome ? "#contact" : "/contact"}
              onClick={(e) => {
                if (isHome) {
                  const el = document.getElementById("contact");
                  if (el) {
                    e.preventDefault();
                    el.scrollIntoView({ behavior: "smooth" });
                  }
                }
              }}
              className="hidden rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-white transition hover:border-[#00D9FF]/60 hover:bg-[#2563FF]/20 md:inline-flex"
            >
              Let&apos;s Connect
            </Link>
            <button
              type="button"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#101014]/80 text-white md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              className="glass-panel-strong mt-3 rounded-3xl p-4 md:hidden"
            >
              <ul className="flex flex-col gap-1">
                {visibleItems.map((item) => {
                  const sectionKey = item.id === "hero" ? "home" : item.id;
                  const isActive = activeId === sectionKey;
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={(e) => handleNavClick(e, item)}
                        className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                          isActive
                            ? "bg-[#2563FF]/20 text-[#00D9FF]"
                            : "text-[#d4d4d8] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
