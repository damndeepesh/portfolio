"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ProjectItem } from "@/data/site";
import { ensureGsap, gsap, SplitText } from "@/engine/gsap";
import { ease } from "@/engine/env";
import { usePage } from "@/engine/next";

export function WorkDetailView({
  project,
  nextProject,
}: {
  project: ProjectItem;
  nextProject: ProjectItem;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  usePage(() => {
    ensureGsap();
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        reduced: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { reduced } = context.conditions as { reduced: boolean };
        if (reduced) {
          gsap.set("[data-split], [data-reveal]", { clearProps: "all", autoAlpha: 1 });
          return;
        }

        const title = root.querySelector<HTMLElement>("[data-split]");
        if (title) {
          SplitText.create(title, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            aria: "auto",
            linesClass: "split-line",
            onSplit(self) {
              gsap.set(title, { visibility: "visible" });
              return gsap.from(self.words, {
                yPercent: 105,
                duration: 0.85,
                stagger: 0.045,
                ease: ease.out,
              });
            },
          });
        }

        const items = root.querySelectorAll<HTMLElement>("[data-reveal]");
        if (items.length) {
          gsap.fromTo(
            items,
            { y: 20, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.8,
              stagger: 0.055,
              delay: 0.1,
              ease: ease.out,
              clearProps: "transform",
            },
          );
        }
      },
      rootRef,
    );

    return () => mm.revert();
  }, rootRef);

  return (
    <div ref={rootRef} className="pt-28 pb-20 lg:pt-32 lg:pb-24">
      <div className="mx-auto w-full max-w-[1260px] px-6 sm:px-10 lg:px-12">
        <div
          data-reveal
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--line)] pb-5 text-sm"
        >
          <Link href="/#work" className="link-rise font-medium text-[color:var(--ink)]">
            ← Back to index
          </Link>
          <span className="meta-mono text-sm text-[color:var(--muted)]">
            {project.index} / {project.year}
          </span>
        </div>

        <div className="mt-12 grid gap-8 border-b border-[color:var(--line)] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p data-reveal className="text-xs font-medium text-[color:var(--accent)]">
              {project.category}
            </p>
            <h1
              data-split="words"
              className="mt-2.5 font-medium tracking-[-0.035em] text-[color:var(--ink)]"
              style={{ fontSize: "clamp(2.25rem, 4.5vw, 3.75rem)", lineHeight: 1.02 }}
            >
              {project.title}
            </h1>
            <p data-reveal className="mt-4 max-w-[54ch] text-base leading-7 text-[color:var(--muted)] sm:text-lg sm:leading-8">
              {project.summary}
            </p>
          </div>

          <div data-reveal className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] transition-[border-color] duration-150 hover:border-[color:var(--ink)]"
              >
                Open live site ↗
              </a>
            ) : null}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-fill
              className="btn-fill inline-flex h-11 items-center rounded-lg bg-[color:var(--ink)] px-6 text-sm font-medium text-[color:var(--ground)]"
            >
              <span className="btn__fill" aria-hidden="true" />
              View {project.title} on GitHub ↗
            </a>
          </div>
        </div>

        <div className="mt-12 grid gap-12 lg:grid-cols-12">
          <div data-reveal className="space-y-6 lg:col-span-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[color:var(--muted)]">
                Role
              </p>
              <p className="mt-1.5 text-base font-medium text-[color:var(--ink)]">{project.role}</p>
            </div>

            <div className="border-t border-[color:var(--line)] pt-6">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[color:var(--muted)]">
                Tech stack
              </p>
              <ul className="mt-3 divide-y divide-[color:var(--line)] border-t border-[color:var(--line)]">
                {project.stack.map((tech) => (
                  <li key={tech} className="py-2 text-sm font-medium text-[color:var(--ink)]">
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div data-reveal className="divide-y divide-[color:var(--line)] lg:col-span-8">
            <section className="pb-9">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[color:var(--ink)]">
                Problem
              </h2>
              <p className="mt-3 max-w-[62ch] text-base leading-7 text-[color:var(--muted)]">
                {project.problem}
              </p>
            </section>

            <section className="py-9">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[color:var(--ink)]">
                Engineering approach
              </h2>
              <p className="mt-3 max-w-[62ch] text-base leading-7 text-[color:var(--muted)]">
                {project.approach}
              </p>
            </section>

            <section className="py-9">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[color:var(--ink)]">
                Pipeline architecture
              </h2>
              <ol className="mt-4 divide-y divide-[color:var(--line)]">
                {project.architecture.map((step, idx) => (
                  <li key={step} className="flex items-baseline gap-4 py-3.5 text-sm sm:text-base">
                    <span className="font-serif-editorial text-lg italic text-[color:var(--accent)]">
                      0{idx + 1}
                    </span>
                    <span className="text-[color:var(--ink)]">{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="pt-9">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-[color:var(--ink)]">
                Outcome
              </h2>
              <p className="mt-3 max-w-[62ch] text-base leading-7 text-[color:var(--muted)]">
                {project.outcome}
              </p>
            </section>
          </div>
        </div>

        <div
          data-reveal
          className="mt-16 flex flex-col gap-4 border-t border-[color:var(--line)] pt-10 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[color:var(--muted)]">
              Next project
            </p>
            <p className="mt-1 text-2xl font-medium tracking-[-0.02em] text-[color:var(--ink)]">
              {nextProject.title}
            </p>
          </div>
          <Link
            href={`/work/${nextProject.slug}`}
            className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] transition-[border-color] duration-150 hover:border-[color:var(--ink)]"
          >
            Inspect {nextProject.title} →
          </Link>
        </div>
      </div>
    </div>
  );
}
