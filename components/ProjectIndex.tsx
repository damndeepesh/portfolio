"use client";

import Link from "next/link";
import { projects } from "@/data/site";

export function ProjectIndex() {
  return (
    <section id="work" className="border-t border-[color:var(--line)] py-20 lg:py-24">
      <div className="mx-auto grid w-full max-w-[1260px] gap-8 px-6 sm:px-10 lg:grid-cols-12 lg:gap-10 lg:px-12">
        <div className="lg:col-span-3">
          <div className="lg:sticky lg:top-24">
            <h2
              data-split="lines"
              className="font-medium tracking-[-0.03em] text-[color:var(--ink)]"
              style={{ fontSize: "var(--t-xl)", lineHeight: 1.06 }}
            >
              Selected work
            </h2>
            <p data-reveal className="meta-mono mt-2.5 text-[11px] uppercase tracking-[0.08em] text-[color:var(--subtle)]">
              05 projects
            </p>
          </div>
        </div>

        <div className="divide-y divide-[color:var(--line)] lg:col-span-9">
          {projects.map((project, idx) => (
            <article
              key={project.slug}
              data-reveal
              className={`group transition-colors duration-150 ${
                idx === 0 ? "pb-8" : "py-8"
              }`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
                  <span className="font-serif-editorial text-xl italic text-[color:var(--accent)]">
                    {project.index}
                  </span>
                  <h3 className="text-xl font-medium tracking-[-0.025em] text-[color:var(--ink)] transition-colors group-hover:text-[color:var(--accent)] sm:text-2xl">
                    <Link href={`/work/${project.slug}`}>
                      {project.title}
                    </Link>
                  </h3>
                  <span className="text-xs text-[color:var(--muted)]">
                    {project.category}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs sm:text-sm">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      aria-label={`Open live ${project.title} site`}
                      className="link-rise font-medium text-[color:var(--accent)]"
                    >
                      Live ↗
                    </a>
                  ) : null}

                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${project.title} source on GitHub`}
                    className="link-rise text-[color:var(--muted)] hover:text-[color:var(--ink)]"
                  >
                    GitHub ↗
                  </a>

                  <Link
                    href={`/work/${project.slug}`}
                    aria-label={`Read ${project.title} case study`}
                    className="inline-flex items-center gap-1 font-medium text-[color:var(--ink)] transition-colors group-hover:text-[color:var(--accent)]"
                  >
                    <span>Case study</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-150 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>

              <p className="mt-2.5 max-w-[66ch] text-sm leading-6 text-[color:var(--muted)] sm:text-base sm:leading-7">
                {project.summary}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
