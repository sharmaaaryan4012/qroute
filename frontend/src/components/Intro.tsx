import type { ReactNode } from "react";

/** Plain-language opening above the workbench. */
export function IntroLayout({ workbench }: { workbench: ReactNode }) {
  return (
    <div className="grid gap-y-7 pt-7 sm:pt-9">
      <section aria-labelledby="intro-title" className="max-w-[36rem]">
        <h1
          id="intro-title"
          className="text-2xl font-semibold leading-tight tracking-tight text-ink text-balance sm:text-[1.875rem]"
        >
          See how one quantum program runs on three kinds of quantum computer
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted text-pretty">
          Quantum computers are built in very different ways, so a program has to be rewritten for
          each one. QRoute does that rewriting for superconducting, trapped-ion and neutral-atom
          chips side by side, then shows what each version costs in extra moves, run time and
          expected errors.
        </p>
        <p className="mt-3 text-base leading-relaxed text-ink">
          Pick a circuit below, switch the router, or paste your own OpenQASM.
        </p>
      </section>

      <div className="min-w-0">{workbench}</div>
    </div>
  );
}
