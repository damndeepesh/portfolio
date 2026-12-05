"use client";

import Link from "next/link";
import { useState } from "react";
import { projects, siteIdentity } from "@/data/site";
import { scrollToTop } from "@/engine/scroll";
import { SignatureSvg } from "@/components/SignatureSvg";
import { FooterPixelWordmark } from "@/components/FooterPixelWordmark";
import { triggerHaptic } from "@/lib/haptics";

export function SiteFooter() {
  const [copied, setCopied] = useState(false);
  const year = new Date().getFullYear();

  async function handleCopyEmail(event: React.MouseEvent<HTMLButtonElement>) {
    const btn = event.currentTarget;
    try {
      await navigator.clipboard.writeText(siteIdentity.email);
      triggerHaptic("success", btn, event.clientX || undefined, event.clientY || undefined);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      triggerHaptic("tap", btn);
      window.location.href = `mailto:${siteIdentity.email}`;
    }
  }

  return (
    <footer
      id="contact"
      className="scroll-mt-16 border-t border-[color:var(--line)] bg-[color:var(--surface)] text-[color:var(--ink)] transition-colors duration-200"
    >
      <div className="mx-auto w-full max-w-[1260px] px-6 pt-12 pb-7 sm:px-10 lg:px-12">
        <div className="grid gap-10 pb-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <h2
              className="max-w-[18ch] font-medium tracking-[-0.035em] text-[color:var(--ink)]"
              style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.25rem)", lineHeight: 1.1 }}
            >
              Let’s build something{" "}
              <em className="font-serif-editorial font-normal italic text-[color:var(--accent)]">
                meaningful
              </em>{" "}
              together.
            </h2>

            <p className="mt-2.5 max-w-[44ch] text-sm leading-6 text-[color:var(--muted)]">
              {siteIdentity.contactBody}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-haptic="manual"
                onClick={handleCopyEmail}
                className="inline-flex h-10 items-center rounded-lg bg-[color:var(--ink)] px-5 text-sm font-medium text-[color:var(--ground)] transition-[background-color,color] duration-150 hover:bg-[color:var(--accent)] hover:text-[color:var(--accent-ink)]"
              >
                {copied ? "Email copied" : siteIdentity.email}
              </button>

              <a
                href={`mailto:${siteIdentity.email}`}
                className="inline-flex h-10 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] transition-colors hover:border-[color:var(--ink)]"
              >
                Send mail ↗
              </a>

              <span role="status" aria-live="polite" className="sr-only">
                {copied ? `${siteIdentity.email} copied to clipboard.` : ""}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-3.5">
              <SignatureSvg className="w-20 shrink-0 text-[color:var(--ink)] opacity-85" />
              <p className="text-xs text-[color:var(--muted)]">
                Based in {siteIdentity.location} · Working {siteIdentity.workMode.toLowerCase()}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6 lg:justify-items-end">
            <div>
              <p className="text-xs font-medium text-[color:var(--muted)]">Index</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/#work" className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]">
                    Work
                  </Link>
                </li>
                <li>
                  <Link href="/#about" className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/#experience" className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]">
                    Experience
                  </Link>
                </li>
                <li>
                  <Link href="/#skills" className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]">
                    Skills
                  </Link>
                </li>
                <li>
                  <Link href="/resume" className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]">
                    Resume
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-[color:var(--muted)]">Profiles</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a
                    href={siteIdentity.links.magoneai}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                  >
                    MagOneAI ↗
                  </a>
                </li>
                <li>
                  <a
                    href={siteIdentity.links.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                  >
                    GitHub ↗
                  </a>
                </li>
                <li>
                  <a
                    href={siteIdentity.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                  >
                    LinkedIn ↗
                  </a>
                </li>
                <li>
                  <a
                    href={siteIdentity.links.kaggle}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                  >
                    Kaggle ↗
                  </a>
                </li>
                <li>
                  <a
                    href={siteIdentity.links.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                  >
                    X (Twitter) ↗
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-[color:var(--muted)]">Projects</p>
              <ul className="mt-3 space-y-2 text-sm">
                {projects.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/work/${p.slug}`}
                      className="text-[color:var(--ink)]/85 transition-colors hover:text-[color:var(--accent)]"
                    >
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Widened Full-Panel Pixel Wordmark & Quiet Colophon */}
        <div className="border-t border-[color:var(--line)] pt-5">
          <FooterPixelWordmark />

          <div className="mt-4 flex flex-col gap-3 pt-2 text-xs text-[color:var(--muted)] sm:flex-row sm:items-center sm:justify-between">
            <span suppressHydrationWarning>© {year} {siteIdentity.name}. All rights reserved.</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex h-8 w-fit items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-4 text-xs font-medium text-[color:var(--ink)] transition-colors hover:border-[color:var(--ink)]"
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
