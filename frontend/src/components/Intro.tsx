import type { ReactNode } from "react";

/**
 * Plain-language opening above the workbench. Every figure here comes from
 * the README benchmark table and project-docs/QRoute.md; keep them in step.
 */
const FIGURES = [
  {
    value: "59 to 78%",
    text: "fewer SWAPs with lookahead routing than with greedy routing, on the superconducting chip, across the four starter circuits",
  },
  {
    value: "49 of 49",
    text: "tests confirm every compiled circuit still computes exactly what the original does",
  },
  {
    value: "From scratch",
    text: "every compiler pass is written in Python, NetworkX and NumPy, with no call to Qiskit's transpiler",
  },
];

/**
 * The opening text, the sourced figures and the workbench share one grid: on
 * wide screens the figures sit beside the text; on phones they move below the
 * workbench so the controls stay near the top.
 */
export function IntroLayout({ workbench }: { workbench: ReactNode }) {
  return (
    <div className="grid gap-x-12 gap-y-7 pt-7 sm:pt-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]">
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

      <dl
        aria-label="Results"
        className="order-last self-start divide-y divide-line border-y border-line lg:order-none"
      >
        {FIGURES.map((figure) => (
          <div key={figure.value} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 py-3">
            <dt className="text-sm font-semibold tabular-nums text-ink">{figure.value}</dt>
            <dd className="text-sm leading-snug text-muted">{figure.text}</dd>
          </div>
        ))}
      </dl>

      <div className="min-w-0 lg:col-span-2">{workbench}</div>
    </div>
  );
}
