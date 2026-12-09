"use client";

import { HARDWARE_NAMES } from "@/components/TopologyGraph";
import type { CircuitStats, CompareEntry, RoutingStrategy } from "@/lib/types";

interface MetricsTableProps {
  inputStats: CircuitStats | null;
  results: CompareEntry[];
  greedyBaseline: Record<string, CompareEntry>;
  strategy: RoutingStrategy;
  isLoading: boolean;
}

const COLUMN_ORDER = ["sc_16", "ion_16", "na_16"];

/** Column headings for the stacked phone layout, where three full names do not fit. */
const COMPACT_LABELS: Record<string, string> = {
  sc_16: "Supercond.",
  ion_16: "Trapped ion",
  na_16: "Neutral atom",
};

const SHORT_LABELS = HARDWARE_NAMES;

function formatUs(ns: number): string {
  const us = ns / 1000.0;
  if (us >= 1000) {
    return `${us.toLocaleString("en-US", { maximumFractionDigits: 0 })} µs`;
  }
  if (us >= 10) {
    return `${us.toLocaleString("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} µs`;
  }
  return `${us.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} µs`;
}

export function MetricsTable({
  inputStats,
  results,
  greedyBaseline,
  strategy,
  isLoading,
}: MetricsTableProps) {
  const byId = Object.fromEntries(results.map((r) => [r.hardware_id, r]));
  const orderedResults = COLUMN_ORDER.map((id) => byId[id]).filter(Boolean);
  const showSkeleton = isLoading && orderedResults.length === 0;

  let winnerId: string | null = null;
  let bestEsp = -1;
  for (const entry of orderedResults) {
    if (entry.noise_estimate.estimated_fidelity > bestEsp) {
      bestEsp = entry.noise_estimate.estimated_fidelity;
      winnerId = entry.hardware_id;
    }
  }

  const getSwapDeltaText = (entry: CompareEntry): string | null => {
    if (strategy !== "lookahead") return null;
    const greedy = greedyBaseline[entry.hardware_id];
    if (!greedy || greedy.swap_count <= 0) return null;
    const diff = entry.swap_count - greedy.swap_count;
    if (diff >= 0) return null;
    const pct = Math.round((Math.abs(diff) / greedy.swap_count) * 100);
    if (pct <= 0) return null;
    return `${pct}% fewer than greedy`;
  };

  const rows = [
    {
      label: "Circuit depth",
      note: "Gate layers from start to finish",
      original: inputStats ? String(inputStats.depth) : "--",
      renderCell: (entry: CompareEntry) => (
        <span>{entry.compiled_stats.depth}</span>
      ),
    },
    {
      label: "One-qubit gates",
      note: "Rotations on a single qubit",
      original: inputStats ? String(inputStats.single_qubit_gates) : "--",
      renderCell: (entry: CompareEntry) => (
        <span>{entry.compiled_stats.single_qubit_gates}</span>
      ),
    },
    {
      label: "Two-qubit gates",
      note: "The slow, error-prone steps",
      original: inputStats ? String(inputStats.two_qubit_gates) : "--",
      renderCell: (entry: CompareEntry) => (
        <span>{entry.compiled_stats.two_qubit_gates}</span>
      ),
    },
    {
      label: "SWAPs inserted",
      note: "Moves to bring linked qubits together",
      original: "0",
      renderCell: (entry: CompareEntry) => {
        const delta = getSwapDeltaText(entry);
        return (
          <span className="whitespace-nowrap">
            {entry.swap_count}
            {delta && (
              <span className="ml-2 font-sans text-xs text-muted">{delta}</span>
            )}
          </span>
        );
      },
    },
    {
      label: "Estimated run time",
      note: "Longest chain of gates, in microseconds",
      original: "--",
      renderCell: (entry: CompareEntry) => (
        <span className="whitespace-nowrap">
          {formatUs(entry.noise_estimate.total_duration_ns)}
        </span>
      ),
    },
    {
      label: "Estimated fidelity",
      note: "Chance the run finishes without error (ESP)",
      original: "100.0%",
      renderCell: (entry: CompareEntry) => {
        const isWinner = entry.hardware_id === winnerId;
        const espPct = (entry.noise_estimate.estimated_fidelity * 100).toFixed(1);
        return (
          <span className={isWinner ? "text-best font-semibold" : "text-ink"}>
            {espPct}%
          </span>
        );
      },
    },
  ];

  const renderCompactCell = (rowLabel: string, entry: CompareEntry) => {
    if (rowLabel !== "SWAPs inserted") {
      return rows.find((r) => r.label === rowLabel)!.renderCell(entry);
    }
    const delta = getSwapDeltaText(entry)?.replace(" than greedy", "");
    return (
      <span className="flex flex-col">
        <span>{entry.swap_count}</span>
        {delta && <span className="text-[11px] leading-tight text-muted">{delta}</span>}
      </span>
    );
  };

  return (
    <section aria-labelledby="metrics-title" className="bg-panel min-w-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-3 sm:px-4 py-3">
        <h2 id="metrics-title" className="text-sm font-semibold text-ink">
          Side-by-side results
        </h2>
        {winnerId && (
          <span className="text-[13px] text-muted">
            Best estimated fidelity:{" "}
            <span className="font-semibold text-best">
              {SHORT_LABELS[winnerId] ?? winnerId}{" "}
              <span className="font-mono tabular-nums">{(bestEsp * 100).toFixed(1)}%</span>
            </span>
          </span>
        )}
      </div>

      {/* Phone layout: one block per metric, three hardware columns, no sideways scroll */}
      <div className="sm:hidden">
        <div className="grid grid-cols-3 min-[360px]:grid-cols-[6.25rem_repeat(3,minmax(0,1fr))] gap-x-2 border-b border-line bg-well px-3 py-2 text-xs text-ink">
          <span className="hidden min-[360px]:block text-muted">Measure</span>
          {COLUMN_ORDER.map((id) => (
            <span key={id} className={`truncate ${id === winnerId ? "text-best font-semibold" : ""}`}>
              {COMPACT_LABELS[id]}
            </span>
          ))}
        </div>
        <dl className="divide-y divide-line">
          {rows.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 min-[360px]:grid-cols-[6.25rem_repeat(3,minmax(0,1fr))] items-start gap-x-2 gap-y-1 px-3 py-2.5"
            >
              <dt className="col-span-3 min-[360px]:col-span-1 min-w-0">
                <span className="block text-xs text-ink leading-snug">{row.label}</span>
                <span className="block text-[11px] tabular-nums text-muted">
                  Original <span className="font-mono">{row.original}</span>
                </span>
              </dt>
              {COLUMN_ORDER.map((id) => {
                const entry = byId[id];
                return (
                  <dd key={id} className="min-w-0 font-mono text-xs tabular-nums text-ink">
                    {showSkeleton ? (
                      <div className="mt-0.5 h-3.5 w-12 bg-[#1a1d24] animate-pulse" />
                    ) : entry ? (
                      renderCompactCell(row.label, entry)
                    ) : (
                      "--"
                    )}
                  </dd>
                );
              })}
            </div>
          ))}
        </dl>
      </div>

      <div className="hidden sm:block w-full overflow-x-auto">
        <table className="w-full min-w-[600px] text-left border-collapse">
          <thead>
            <tr className="border-b border-line bg-well text-[13px] text-muted">
              <th className="py-2.5 px-4 font-medium">Measure</th>
              <th className="py-2.5 px-4 font-medium">Original circuit</th>
              {COLUMN_ORDER.map((id) => (
                <th
                  key={id}
                  className={`py-2.5 px-4 font-medium ${id === winnerId ? "text-best" : "text-ink"}`}
                >
                  {SHORT_LABELS[id]}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-line font-mono text-[13px] tabular-nums">
            {rows.map((row) => (
              <tr key={row.label}>
                <td className="py-2.5 px-4 font-sans">
                  <span className="block text-ink">{row.label}</span>
                  <span className="block text-xs text-muted">{row.note}</span>
                </td>
                <td className="py-2.5 px-4 text-muted">{row.original}</td>
                {showSkeleton
                  ? COLUMN_ORDER.map((id) => (
                      <td key={id} className="py-2.5 px-4">
                        <div className="h-3.5 w-16 bg-[#1a1d24] animate-pulse" />
                      </td>
                    ))
                  : COLUMN_ORDER.map((id) => {
                      const entry = byId[id];
                      return (
                        <td key={id} className="py-2.5 px-4 text-ink">
                          {entry ? row.renderCell(entry) : "--"}
                        </td>
                      );
                    })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
