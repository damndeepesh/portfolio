import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://deepeshgupta.dev";
const siteTitle =
  "Deepesh Gupta (damndeepesh) — AI Engineer in Kota, Rajasthan, India";
const siteDescription =
  "AI Engineer based in Kota, Rajasthan, India (Associate AI Engineer at Magure). Building local-first agent memory (Recalla), production LLM applications, RAG systems, and computer vision pipelines.";

const profileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  dateCreated: "2025-01-01T00:00:00+05:30",
  dateModified: "2026-12-03T21:10:00+05:30",
  url: `${siteUrl}/`,
  name: siteTitle,
  description: siteDescription,
  inLanguage: "en-IN",
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#person`,
    name: "Deepesh Gupta",
    givenName: "Deepesh",
    familyName: "Gupta",
    alternateName: "damndeepesh",
    identifier: "damndeepesh",
    url: `${siteUrl}/`,
    email: "mailto:hello@deepeshgupta.dev",
    jobTitle: "Associate AI Engineer",
    description: siteDescription,
    nationality: {
      "@type": "Country",
      name: "India",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kota",
      addressRegion: "Rajasthan",
      addressCountry: "IN",
    },
    homeLocation: {
      "@type": "Place",
      name: "Kota, Rajasthan, India",
    },
    worksFor: {
      "@type": "Organization",
      name: "Magure",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "KK Modi University",
    },
    knowsAbout: [
      "Artificial Intelligence",
      "Machine Learning",
      "Large Language Models",
      "Agent Memory Systems",
      "Retrieval-Augmented Generation",
      "Computer Vision",
      "Object Detection",
      "PyTorch",
      "LangChain",
      "Python",
      "Rust",
    ],
    sameAs: [
      "https://damndeepesh.dev",
      "https://github.com/damndeepesh",
      "https://www.linkedin.com/in/damndeepesh",
      "https://www.kaggle.com/damndeepesh",
      "https://x.com/damndeepesh",
      "https://deepeshgupta.dev/recalla/",
    ],
  },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  url: `${siteUrl}/`,
  name: "Deepesh Gupta — AI Engineer",
  alternateName: "damndeepesh",
  description: siteDescription,
  inLanguage: "en-IN",
  author: {
    "@type": "Person",
    name: "Deepesh Gupta",
    url: `${siteUrl}/`,
  },
};

const recallaSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Recalla",
  description:
    "Local-first memory engine for Claude Code, Codex, and coding agents with source-linked staleness checks and token-budgeted context packing.",
  url: `${siteUrl}/recalla/`,
  codeRepository: "https://github.com/damndeepesh/recalla",
  programmingLanguage: "Rust",
  runtimePlatform: "macOS, Linux",
  author: {
    "@type": "Person",
    name: "Deepesh Gupta",
    url: `${siteUrl}/`,
  },
};

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | Deepesh Gupta (damndeepesh)",
  },
  description: siteDescription,
  icons: {
    icon: "/icon.svg",
  },
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  authors: [{ name: "Deepesh Gupta", url: siteUrl }],
  creator: "Deepesh Gupta",
  publisher: "Deepesh Gupta",
  category: "technology",
  keywords: [
    "Deepesh Gupta",
    "damndeepesh",
    "AI Engineer",
    "AI Engineer India",
    "AI Engineer Rajasthan",
    "AI Engineer Kota",
    "AI/ML Engineer",
    "Machine Learning Engineer India",
    "LLM Engineer",
    "RAG Systems",
    "Computer Vision Engineer",
    "Recalla",
    "Magure",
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
    siteName: "Deepesh Gupta — AI Engineer",
    locale: "en_IN",
    alternateLocale: ["en_US"],
    type: "profile",
    firstName: "Deepesh",
    lastName: "Gupta",
    username: "damndeepesh",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    creator: "@damndeepesh",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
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
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
