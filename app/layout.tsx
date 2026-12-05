import type { Metadata, Viewport } from "next";
import "./globals.css";
import { geist, instrumentSerif, geistMono } from "./fonts";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { siteIdentity } from "@/data/site";
import { ThemeWave } from "@/components/ThemeWave";
import { Motion } from "@/components/Motion";
import { BootLoader } from "@/components/BootLoader";

const siteUrl = siteIdentity.url;
const siteTitle = `${siteIdentity.name} | Associate AI Engineer`;
const siteDescription =
  "Associate AI Engineer at Magure building MagOneAI, enterprise MCP infrastructure, local-first agent memory (Recalla), and post-quantum security tooling (Vantage).";

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  dateCreated: "2025-01-01T00:00:00+05:30",
  dateModified: "2026-12-06T03:00:00+05:30",
  url: `${siteUrl}/`,
  name: siteTitle,
  description: siteDescription,
  inLanguage: "en-IN",
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: siteIdentity.name,
    givenName: "Deepesh",
    familyName: "Gupta",
    alternateName: siteIdentity.handle,
    identifier: siteIdentity.handle,
    url: `${siteUrl}/`,
    email: `mailto:${siteIdentity.email}`,
    jobTitle: siteIdentity.role,
    description: siteDescription,
    nationality: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Raipur",
      addressRegion: "Chhattisgarh",
      addressCountry: "IN",
    },
    homeLocation: {
      "@type": "Place",
      name: "Raipur, India",
    },
    worksFor: {
      "@type": "Organization",
      name: siteIdentity.company,
      url: siteIdentity.links.magoneai,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "KK Modi University",
    },
    knowsAbout: [
      "Artificial Intelligence",
      "Model Context Protocol (MCP)",
      "Agent Memory Systems",
      "Multi-Agent Orchestration",
      "Retrieval-Augmented Generation",
      "Post-Quantum Cryptography",
      "Rust",
      "Python",
      "TypeScript",
    ],
    sameAs: [
      siteIdentity.links.github,
      siteIdentity.links.linkedin,
      siteIdentity.links.kaggle,
      siteIdentity.links.x,
      `${siteUrl}/recalla/`,
      `${siteUrl}/vantage/`,
    ],
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: `${siteUrl}/`,
  name: `${siteIdentity.name} — ${siteIdentity.role}`,
  alternateName: siteIdentity.handle,
  description: siteDescription,
  inLanguage: "en-IN",
  author: {
    "@type": "Person",
    name: siteIdentity.name,
    url: `${siteUrl}/`,
  },
};

const recallaSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Recalla",
  description:
    "Local-first Rust memory engine for Claude Code, Codex, and coding agents with code-anchored provenance, contradiction superseding, and explainable context packing.",
  url: `${siteUrl}/recalla/`,
  codeRepository: "https://github.com/damndeepesh/recalla",
  programmingLanguage: "Rust",
  runtimePlatform: "macOS, Linux",
  author: {
    "@type": "Person",
    name: siteIdentity.name,
    url: `${siteUrl}/`,
  },
};

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | Deepesh Gupta",
  },
  description: siteDescription,
  icons: {
    icon: "/icon.svg",
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  authors: [{ name: siteIdentity.name, url: siteUrl }],
  creator: siteIdentity.name,
  publisher: siteIdentity.name,
  category: "technology",
  keywords: [
    "Deepesh Gupta",
    "damndeepesh",
    "Magure",
    "MagOneAI",
    "Associate AI Engineer",
    "MCP",
    "Recalla",
    "Vantage",
    "Rust",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "Deepesh Gupta Portfolio",
    locale: "en_IN",
    alternateLocale: ["en_US"],
    type: "profile",
    firstName: "Deepesh",
    lastName: "Gupta",
    username: siteIdentity.handle,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    creator: `@${siteIdentity.handle}`,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#08090A" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${instrumentSerif.variable} ${geistMono.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(profileSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(recallaSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}

        <div id="curtain" aria-hidden="true">
          <div className="curtain__panel" />
        </div>

        <BootLoader />
        <ThemeWave />
        <Motion />
      </body>
    </html>
  );
}
