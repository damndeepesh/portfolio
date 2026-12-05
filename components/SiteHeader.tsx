"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteIdentity } from "@/data/site";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SoundToggle } from "@/components/SoundToggle";

const NAV_ITEMS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Skills", href: "/#skills" },
  { label: "Contact", href: "/#contact" },
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (menuOpen && !dialog.open) {
      dialog.showModal();
    } else if (!menuOpen && dialog.open) {
      dialog.close();
      menuBtnRef.current?.focus();
    }
  }, [menuOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      setMenuOpen(false);
    };
    dialog.addEventListener("cancel", onCancel);
    return () => dialog.removeEventListener("cancel", onCancel);
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <div
        id="scroll-progress"
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-[color:var(--accent-brand)]"
      />

      <header className="site-header fixed inset-x-0 top-0 z-40 transition-colors duration-300">
        <div className="mx-auto flex h-16 w-full max-w-[1260px] items-center justify-between gap-6 px-6 sm:px-10 lg:px-12">
          <div className="flex min-w-0 items-center">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center gap-2.5 text-sm font-medium tracking-[-0.015em] text-[color:var(--ink)]"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 bg-[color:var(--accent-brand)]" />
              <span>{siteIdentity.name}</span>
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group/nav inline-flex min-h-10 items-center text-[13.5px] font-medium text-[color:var(--muted)] transition-colors hover:text-[color:var(--ink)]"
              >
                <span className="roll">
                  <span>{item.label}</span>
                  <span aria-hidden="true" className="text-[color:var(--accent)]">
                    {item.label}
                  </span>
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <SoundToggle />
            <ThemeToggle />

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-dialog"
              aria-label="Open navigation menu"
              className="inline-flex h-9 items-center text-xs font-semibold uppercase tracking-[0.06em] text-[color:var(--ink)] md:hidden"
            >
              Menu
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={dialogRef}
        id="mobile-nav-dialog"
        aria-label="Navigation menu"
        className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain border-none bg-[color:var(--ground)] p-6 text-[color:var(--ink)] backdrop:bg-black/40"
      >
        <div className="mx-auto flex h-full max-w-lg flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[color:var(--line)] pb-4">
            <span className="text-sm font-semibold text-[color:var(--ink)]">
              {siteIdentity.name}
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-10 items-center text-xs font-semibold uppercase tracking-[0.06em] text-[color:var(--ink)]"
            >
              Close
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1 py-8">
            {NAV_ITEMS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-14 items-baseline justify-between border-b border-[color:var(--line)] py-3 text-3xl font-medium tracking-[-0.025em] text-[color:var(--ink)]"
              >
                <span>{item.label}</span>
                <span className="meta-mono text-xs text-[color:var(--muted)]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--line)] pt-5 text-xs text-[color:var(--muted)]">
            <Link
              href="/resume"
              onClick={() => setMenuOpen(false)}
              className="link-rise font-medium text-[color:var(--ink)]"
            >
              Resume →
            </Link>
            <a href={`mailto:${siteIdentity.email}`} className="link-rise font-medium text-[color:var(--ink)]">
              {siteIdentity.email}
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
