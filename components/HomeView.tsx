"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  capabilityGroups,
  experiences,
  proofMetrics,
  siteIdentity,
} from "@/data/site";
import { ensureGsap, gsap, ScrollTrigger, SplitText } from "@/engine/gsap";
import { ease } from "@/engine/env";
import { usePage } from "@/engine/next";
import { HeroBackdrop } from "@/components/HeroBackdrop";
import { ProjectIndex } from "@/components/ProjectIndex";

export function HomeView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroDividerRef = useRef<HTMLDivElement>(null);

  usePage(() => {
    ensureGsap();
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        motion: "(prefers-reduced-motion: no-preference)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, motion, reduced } = context.conditions as {
          desktop: boolean;
          motion: boolean;
          reduced: boolean;
        };

        if (reduced) {
          gsap.set("[data-split], [data-reveal], [data-intro-item], [data-intro-title]", {
            clearProps: "all",
            autoAlpha: 1,
          });
          return;
        }

        if (motion) {
          const h1 = root.querySelector<HTMLElement>("[data-intro-title]");
          if (h1) {
            let introDone = false;
            SplitText.create(h1, {
              type: "lines,words",
              mask: "lines",
              autoSplit: true,
              aria: "auto",
              linesClass: "split-line",
              onSplit(self) {
                if (introDone) {
                  gsap.set(self.words, { yPercent: 0, autoAlpha: 1 });
                  return;
                }
                gsap.set(h1, { visibility: "visible" });
                const tl = gsap.timeline({
                  onComplete: () => {
                    introDone = true;
                  },
                });
                tl.from(self.words, {
                  yPercent: 108,
                  duration: 0.9,
                  stagger: 0.045,
                  ease: ease.out,
                });
                return tl;
              },
            });
          }

          if (heroDividerRef.current) {
            gsap.fromTo(
              heroDividerRef.current,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 1.0, delay: 0.14, ease: ease.out, clearProps: "transform" },
            );
          }

          const introItems = root.querySelectorAll<HTMLElement>("[data-intro-item]");
          if (introItems.length) {
            gsap.fromTo(
              introItems,
              { y: 18, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.82,
                stagger: 0.055,
                delay: 0.12,
                ease: ease.out,
                clearProps: "transform",
              },
            );
          }

          const revealNodes = gsap.utils.toArray<HTMLElement>(
            "[data-reveal], [data-split]:not([data-intro-title])",
            root,
          );
          if (revealNodes.length) {
            gsap.set(revealNodes, { y: 18, autoAlpha: 0 });
            ScrollTrigger.batch(revealNodes, {
              interval: 0.06,
              batchMax: 5,
              start: "top 92%",
              once: true,
              onEnter: (batch) => {
                gsap.to(batch, {
                  y: 0,
                  autoAlpha: 1,
                  duration: 0.72,
                  stagger: 0.05,
                  ease: ease.out,
                  overwrite: true,
                  clearProps: "transform",
                });
              },
            });
          }
        }

        if (desktop && heroStageRef.current) {
          gsap.to(heroStageRef.current, {
            y: 28,
            ease: "none",
            scrollTrigger: {
              trigger: heroStageRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      },
      rootRef,
    );

    return () => {
      mm.revert();
    };
  }, rootRef);

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* SECTION 1: Monumental Full-Stage Hero */}
      <section className="relative flex min-h-[92svh] flex-col justify-between overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16">
        <HeroBackdrop />

        <div
          ref={heroStageRef}
          className="relative z-10 mx-auto flex w-full max-w-[1260px] flex-1 flex-col justify-between gap-12 px-6 sm:px-10 lg:px-12"
        >
          {/* Top Coordinate Strip */}
          <div
            data-intro-item
            className="flex flex-wrap items-center justify-between gap-3 text-xs text-[color:var(--muted)]"
          >
            <span className="inline-flex items-center gap-2 font-medium text-[color:var(--ink)]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[color:var(--accent-brand)]" />
              {siteIdentity.role} · {siteIdentity.company}
            </span>
            <span className="meta-mono">
              {siteIdentity.location} · {siteIdentity.workMode}
            </span>
          </div>

          {/* Centerpiece Typography */}
          <div className="my-auto py-4">
            <h1
              data-intro-title
              className="font-medium leading-[0.96] tracking-[-0.04em] text-[color:var(--ink)] sm:-ml-[0.03em] sm:leading-[0.88]"
              style={{ fontSize: "clamp(2.55rem, 8.2vw, 8.25rem)" }}
            >
              {siteIdentity.name}
            </h1>

            <p
              data-intro-item
              className="mt-7 max-w-[42ch] font-normal tracking-[-0.015em] text-[color:var(--ink)]/90"
              style={{ fontSize: "clamp(1.2rem, 1.95vw, 1.85rem)", lineHeight: 1.32 }}
            >
              {siteIdentity.heroLead}
            </p>
          </div>

          {/* Anchored Bottom Row */}
          <div className="relative pt-8">
            <div
              ref={heroDividerRef}
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px bg-[color:var(--line)]"
            />

            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div data-intro-item className="lg:col-span-6">
                <p className="max-w-[48ch] text-sm leading-6 text-[color:var(--muted)]">
                  {siteIdentity.heroNote}{" "}
                  <a
                    href={siteIdentity.links.magoneai}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-rise inline-block font-medium text-[color:var(--ink)] hover:text-[color:var(--accent)]"
                  >
                    MagOneAI ↗
                  </a>
                </p>
              </div>

              <div
                data-intro-item
                className="flex flex-wrap items-center gap-3 lg:col-span-6 lg:justify-end"
              >
                <a
                  href={`mailto:${siteIdentity.email}`}
                  data-fill
                  className="btn-fill inline-flex h-11 items-center rounded-lg bg-[color:var(--ink)] px-6 text-sm font-medium text-[color:var(--ground)]"
                >
                  <span className="btn__fill" aria-hidden="true" />
                  Get in touch
                </a>

                <Link
                  href={siteIdentity.links.resume}
                  className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] transition-[border-color] duration-150 hover:border-[color:var(--ink)]"
                >
                  Resume
                </Link>

                <a
                  href={siteIdentity.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] transition-[border-color] duration-150 hover:border-[color:var(--ink)]"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Stacked Selected Work */}
      <ProjectIndex />

      {/* SECTION 3: About & Proof */}
      <section id="about" className="border-t border-[color:var(--line)] bg-[color:var(--surface)] py-20 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1260px] gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12">
          <div data-reveal className="lg:col-span-3">
            <h2
              className="font-medium tracking-[-0.03em] text-[color:var(--ink)]"
              style={{ fontSize: "var(--t-xl)", lineHeight: 1.06 }}
            >
              About
            </h2>
            <p className="mt-2.5 text-xs leading-5 text-[color:var(--muted)]">
              KK Modi University
              <br />
              B.Tech CSE (AI & ML)
            </p>
          </div>

          <div className="lg:col-span-9">
            <p
              data-split="lines"
              className="max-w-[34ch] text-2xl font-medium tracking-[-0.025em] text-[color:var(--ink)] sm:text-3xl sm:leading-tight"
            >
              {siteIdentity.aboutHeading}
            </p>
            <p data-reveal className="mt-4 max-w-[60ch] text-sm leading-7 text-[color:var(--muted)] sm:text-base">
              {siteIdentity.aboutBody}
            </p>

            <div className="mt-12 grid gap-8 border-t border-[color:var(--line)] pt-9 sm:grid-cols-3">
              {proofMetrics.map((metric) => (
                <div key={metric.label} data-reveal>
                  <p
                    className="font-serif-editorial text-5xl text-[color:var(--ink)] sm:text-6xl"
                    style={{ lineHeight: 0.95, fontVariantNumeric: "tabular-nums" }}
                  >
                    {metric.value}
                  </p>
                  <p className="mt-3 text-sm font-medium text-[color:var(--ink)]">{metric.label}</p>
                  <p className="mt-0.5 text-xs text-[color:var(--muted)]">{metric.context}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: Separate Experience */}
      <section id="experience" className="border-t border-[color:var(--line)] py-20 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1260px] gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12">
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <h2
                data-split="lines"
                className="font-medium tracking-[-0.03em] text-[color:var(--ink)]"
                style={{ fontSize: "var(--t-xl)", lineHeight: 1.06 }}
              >
                Experience
              </h2>
              <div data-reveal className="mt-4">
                <Link
                  href={siteIdentity.links.resume}
                  className="link-rise inline-flex items-center text-sm font-medium text-[color:var(--accent)]"
                >
                  Full resume →
                </Link>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[color:var(--line)] lg:col-span-9">
            {experiences.map((exp, idx) => (
              <div
                key={`${exp.company}-${exp.role}`}
                data-reveal
                className={`grid gap-3 ${idx === 0 ? "pb-8" : "py-8"} sm:grid-cols-12 sm:gap-6`}
              >
                <div className="sm:col-span-4">
                  <p className="meta-mono text-xs text-[color:var(--ink)]">
                    {exp.period}
                  </p>
                  <p className="mt-1 text-xs text-[color:var(--muted)]">{exp.location}</p>
                </div>

                <div className="sm:col-span-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-lg font-medium tracking-[-0.02em] text-[color:var(--ink)] sm:text-xl">
                      {exp.role} ·{" "}
                      <span className="font-serif-editorial text-2xl font-normal italic text-[color:var(--muted)]">
                        {exp.company}
                      </span>
                    </h3>
                    {exp.url ? (
                      <a
                        href={exp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-rise text-xs font-medium text-[color:var(--accent)]"
                      >
                        {exp.urlLabel ?? "Product ↗"}
                      </a>
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[color:var(--muted)] sm:text-base sm:leading-7">
                    {exp.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: Separate Skills (Clean Balanced Rows — Static Scannable Labels) */}
      <section id="skills" className="border-t border-[color:var(--line)] bg-[color:var(--surface)] py-20 lg:py-24">
        <div className="mx-auto grid w-full max-w-[1260px] gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12">
          <div className="lg:col-span-3">
            <h2
              data-split="lines"
              className="font-medium tracking-[-0.03em] text-[color:var(--ink)]"
              style={{ fontSize: "var(--t-xl)", lineHeight: 1.06 }}
            >
              Skills
            </h2>
            <p data-reveal className="mt-2.5 text-xs leading-5 text-[color:var(--muted)]">
              Core languages, frameworks, and AI engineering tooling.
            </p>
          </div>

          <div className="divide-y divide-[color:var(--line)] lg:col-span-9">
            {capabilityGroups.map((group, idx) => (
              <div
                key={group.id}
                data-reveal
                className={`grid gap-4 ${idx === 0 ? "pb-7" : "py-7"} sm:grid-cols-12 sm:items-baseline sm:gap-6`}
              >
                <div className="sm:col-span-4">
                  <h3 className="text-base font-medium tracking-[-0.015em] text-[color:var(--ink)]">
                    {group.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[color:var(--muted)]">{group.focus}</p>
                </div>

                <ul className="flex flex-wrap gap-2 sm:col-span-8">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-md border border-[color:var(--line)] bg-[color:var(--elevated)] px-2.5 py-1 text-xs font-medium text-[color:var(--ink)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
