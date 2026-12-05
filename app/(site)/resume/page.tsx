import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Resume | Deepesh Gupta",
  description: "Curriculum vitae of Deepesh Gupta, Associate AI Engineer.",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <section className="pt-28 pb-24 sm:pt-36">
      <div className="mx-auto w-full max-w-[1260px] px-6 sm:px-10 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[color:var(--line)] pb-6">
          <div>
            <p className="text-sm font-medium text-[color:var(--accent)]">Resume</p>
            <h1
              className="mt-2 font-medium tracking-[-0.035em] text-[color:var(--ink)]"
              style={{ fontSize: "var(--t-xl)", lineHeight: 1.02 }}
            >
              Curriculum Vitae
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] px-5 text-sm font-medium text-[color:var(--ink)] hover:border-[color:var(--ink)]"
            >
              ← Portfolio
            </Link>
            <a
              href="/Resume.pdf"
              download
              data-fill
              className="btn-fill inline-flex h-11 items-center rounded-lg bg-[color:var(--ink)] px-6 text-sm font-medium text-[color:var(--ground)]"
            >
              <span className="btn__fill" aria-hidden="true" />
              Download PDF
            </a>
          </div>
        </div>

        <div className="mt-8 md:hidden">
          <div className="surface-card rounded-2xl p-6">
            <p className="text-sm leading-6 text-[color:var(--muted)]">
              Inline PDF embedding varies across mobile browsers. Open or download the PDF directly for clear reading.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="/Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--surface)] px-5 text-sm font-medium text-[color:var(--ink)]"
              >
                Open PDF ↗
              </a>
            </div>
          </div>
        </div>

        <div className="surface-card mt-8 hidden overflow-hidden rounded-2xl p-2 md:block">
          <iframe
            title="Deepesh Gupta Resume"
            src="/Resume.pdf#view=FitH"
            className="h-[calc(100dvh-16rem)] min-h-[540px] w-full rounded-xl bg-white"
          />
        </div>
      </div>
    </section>
  );
}
