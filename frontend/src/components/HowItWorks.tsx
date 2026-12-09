const STEPS = [
  {
    name: "Read",
    text: "Parses the OpenQASM 2.0 source into QRoute's own circuit graph and splits three-qubit gates into one- and two-qubit gates.",
  },
  {
    name: "Route",
    text: "Places the program's qubits on the chip and inserts SWAPs so every two-qubit gate lands on a linked pair. Greedy moves toward the next gate by the shortest path; lookahead scores each SWAP against up to the next 20 two-qubit gates.",
  },
  {
    name: "Translate",
    text: "Rewrites every gate into the chip's native set: CX on superconducting, RZZ on trapped-ion and CZ on neutral-atom.",
  },
  {
    name: "Tidy",
    text: "Merges runs of one-qubit gates into one rotation and cancels pairs of gates that undo each other.",
  },
  {
    name: "Score",
    text: "Schedules gates in parallel to estimate run time, then combines gate, idle and readout errors into an estimated success probability (ESP).",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="py-10 sm:py-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="how-title" className="text-xl font-semibold tracking-tight text-ink">
          How QRoute compiles a circuit
        </h2>
        <a
          href="https://github.com/sharmaaaryan4012/qroute#readme"
          className="inline-flex min-h-11 items-center text-sm text-muted underline decoration-line-strong hover:text-ink hover:decoration-ink transition-colors"
        >
          Read the code and benchmarks on GitHub
        </a>
      </div>
      <ol className="mt-5 divide-y divide-line border-y border-line">
        {STEPS.map((step, index) => (
          <li
            key={step.name}
            className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[10rem_minmax(0,1fr)]"
          >
            <span className="text-sm font-semibold text-ink">
              <span className="mr-2 font-mono font-normal tabular-nums text-faint">{index + 1}</span>
              {step.name}
            </span>
            <p className="max-w-[64ch] text-sm leading-relaxed text-muted text-pretty">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
