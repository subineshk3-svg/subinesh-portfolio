import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { siteConfig } from "@/config/site.config";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.siteName,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.heroIntro,
  keywords: [
    "Subinesh K",
    "Engineering the Future",
    "ECE Engineer",
    "IIT Madras BS Data Science",
    "Full Stack Developer",
    "MERN Stack",
    "Machine Learning",
    "IoT",
    "Embedded Systems",
    "Robotics",
    "Bioinformatics",
  ],
  openGraph: {
    title: siteConfig.siteName,
    description: siteConfig.heroIntro,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#050505] text-white antialiased selection:bg-[#2563FF]/40">
        {children}
      </body>
    </html>
  );
}
