import React from "react";
import type { Metadata } from "next";
import { Navbar } from "@/components/portfolio/Navbar";
import { ContactSection } from "@/components/portfolio/ContactSection";
import { Footer } from "@/components/portfolio/Footer";
import { getPublicPortfolioData } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Subinesh K.",
};

export default async function ContactPage() {
  const data = await getPublicPortfolioData();
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <Navbar visibility={data.settings.sectionVisibility} />
      <main className="pt-12">
        <ContactSection profile={data.profile} settings={data.settings} />
      </main>
      <Footer />
    </div>
  );
}
