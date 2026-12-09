"use client";

import { useEffect, useState, type SyntheticEvent } from "react";
import type { CompareEntry, HardwareProfile } from "@/lib/types";

interface TopologyCardProps {
  profile: HardwareProfile;
  result?: CompareEntry;
  isLoading?: boolean;
}

interface HoveredEdge {
  qA: number;
  qB: number;
  swaps: number;
  /** Pixel position of the link's midpoint inside the canvas container. */
  x: number;
  y: number;
  containerWidth: number;
}

const SVG_WIDTH = 340;
const SVG_HEIGHT = 236;
const PAD_X = 36;
const PAD_Y = 30;

function getSwapEdgeColor(swaps: number, maxSwaps: number): string {
  if (swaps <= 0 || maxSwaps <= 0) return "#2a2e36";
  const ratio = swaps / maxSwaps;
  // Same three steps as the key above the maps (MapKey).
  if (ratio >= 0.67) return "#dc2626";
  if (ratio >= 0.34) return "#ea6a0c";
  return "#d9a406";
}

function getSwapStrokeWidth(swaps: number, maxSwaps: number, isAllToAll: boolean): number {
  if (swaps <= 0) return isAllToAll ? 0.75 : 1.15;
  const ratio = maxSwaps > 0 ? swaps / maxSwaps : 1;
  return 2.2 + ratio * 1.8;
}

function getEdgeSwapCount(
  edgeSwaps: Record<string, number>,
  u: number,
  v: number
): number {
  const a = Math.min(u, v);
  const b = Math.max(u, v);
  return edgeSwaps[`${a}-${b}`] ?? edgeSwaps[`${b}-${a}`] ?? 0;
}

/**
 * Converts an SVG-space point to pixels inside the canvas container. The SVG is
 * letterboxed (aspect ratio preserved), so a plain percentage of the viewBox
 * lands in the wrong place whenever the card is wider than the graph.
 */
function toContainerPixels(
  e: SyntheticEvent<SVGElement>,
  x: number,
  y: number
): { x: number; y: number; width: number } | null {
  const svg = e.currentTarget.ownerSVGElement;
  const container = svg?.parentElement;
  const ctm = svg?.getScreenCTM();
  if (!svg || !container || !ctm) return null;
  const point = new DOMPoint(x, y).matrixTransform(ctm);
  const box = container.getBoundingClientRect();
  return { x: point.x - box.left, y: point.y - box.top, width: box.width };
}

function normalizePositions(
  positions: Record<string, [number, number]>
): Record<number, { x: number; y: number }> {
  const entries = Object.entries(positions);
  if (entries.length === 0) return {};

  const xs = entries.map(([, p]) => p[0]);
  const ys = entries.map(([, p]) => p[1]);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const usableW = SVG_WIDTH - 2 * PAD_X;
  const usableH = SVG_HEIGHT - 2 * PAD_Y;

  const mapped: Record<number, { x: number; y: number }> = {};
  for (const [key, [rawX, rawY]] of entries) {
    const q = Number(key);
    mapped[q] = {
      x: PAD_X + ((rawX - minX) / spanX) * usableW,
      y: PAD_Y + ((rawY - minY) / spanY) * usableH,
    };
  }
  return mapped;
}

/** Display names, shared by the cards, the skeletons and the results table. */
export const HARDWARE_NAMES: Record<string, string> = {
  sc_16: "Superconducting",
  ion_16: "Trapped-ion",
  na_16: "Neutral-atom",
};

/** One plain line per chip, from the hardware facts in the write-up. */
export const HARDWARE_NOTES: Record<string, string> = {
  sc_16: "Fastest gates, fewest links",
  ion_16: "Every pair linked, slowest gates",
  na_16: "Neighbors and diagonals linked",
};

export function TopologySkeleton({ id }: { id: string }) {
  const title = HARDWARE_NAMES[id] ?? id;
  const note = HARDWARE_NOTES[id];
  return (
    <div className="flex flex-col bg-panel min-w-0">
      <div className="flex items-start justify-between gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <span className="block text-sm font-semibold text-ink">
            {title} <span className="font-normal text-muted">16 qubits</span>
          </span>
          {note && <span className="block text-[13px] text-muted">{note}</span>}
        </div>
        <div className="mt-1 h-3 w-16 bg-[#1a1d24] animate-pulse" />
      </div>
      <div className="h-56 bg-canvas p-4 flex flex-col justify-between">
        <div className="grid grid-cols-4 gap-4 my-auto px-6">
          {Array.from({ length: 16 }).map((_, idx) => (
            <div key={idx} className="mx-auto h-4 w-4 bg-[#1a1d24] animate-pulse" />
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
        <div className="h-3 w-32 bg-[#1a1d24] animate-pulse" />
        <div className="h-8 w-32 bg-[#1a1d24] animate-pulse" />
      </div>
    </div>
  );
}

export function TopologyCard({ profile, result, isLoading }: TopologyCardProps) {
  const [pinnedEdge, setHoveredEdge] = useState<
    (HoveredEdge & { source?: CompareEntry }) | null
  >(null);
  // A new compile result changes every link's count, so a tooltip from the
  // previous result is dropped instead of showing a stale number.
  const hoveredEdge = pinnedEdge && pinnedEdge.source === result ? pinnedEdge : null;
  const [showQasmModal, setShowQasmModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Modal: close on Escape and keep the page behind it from scrolling.
  useEffect(() => {
    if (!showQasmModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowQasmModal(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [showQasmModal]);

  const isRefreshing = Boolean(isLoading && result);

  const coords = normalizePositions(profile.positions);
  const activeSet = new Set(result?.active_qubits ?? []);
  const edgeSwaps = result?.edge_swap_counts ?? {};
  const maxSwaps = Math.max(0, ...Object.values(edgeSwaps));

  const native2q = (
    result?.native_2q_gates?.[0] ||
    profile.native_2q_gates[0] ||
    "cx"
  ).toUpperCase();
  const swapCount = result?.swap_count ?? 0;

  const handleCopy = async () => {
    if (!result?.compiled_qasm) return;
    try {
      await navigator.clipboard.writeText(result.compiled_qasm);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = result.compiled_qasm;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <>
      <div className="flex flex-col bg-panel min-w-0">
        <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-ink truncate">
              {HARDWARE_NAMES[profile.id] ?? profile.name}{" "}
              <span className="font-normal text-muted">{profile.num_qubits} qubits</span>
            </h2>
            {HARDWARE_NOTES[profile.id] && (
              <p className="text-[13px] text-muted">{HARDWARE_NOTES[profile.id]}</p>
            )}
          </div>
          <div className="shrink-0 text-right">
            <span className="block font-mono text-sm tabular-nums text-ink">
              {result ? `${swapCount} ${swapCount === 1 ? "SWAP" : "SWAPs"}` : "--"}
            </span>
            <span className="block text-[13px] text-muted">
              <span className="font-mono">{native2q}</span> gates
            </span>
          </div>
        </div>

        {/* SVG Coupling Graph Canvas */}
        <div
          className="relative flex-1 bg-canvas p-2 overflow-hidden"
          onClick={() => setHoveredEdge(null)}
        >
          {isLoading && !result ? (
            <div className="h-56 p-4 flex items-center justify-center">
              <div className="grid grid-cols-4 gap-5 w-48">
                {Array.from({ length: 16 }).map((_, idx) => (
                  <div key={idx} className="mx-auto h-3.5 w-3.5 bg-[#1a1d24] animate-pulse" />
                ))}
              </div>
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className={`w-full h-56 sm:h-64 md:h-72 lg:h-56 select-none transition-opacity duration-200 ${
                isRefreshing ? "opacity-40" : "opacity-100"
              }`}
              style={{ WebkitTouchCallout: "none" }}
              role="img"
              aria-label={`${profile.name} coupling topology`}
            >
              {/* Draw unused edges first, then thermal SWAP edges on top (zero blur/glow) */}
              {profile.edges
                .slice()
                .sort(
                  ([a1, b1], [a2, b2]) =>
                    getEdgeSwapCount(edgeSwaps, a1, b1) -
                    getEdgeSwapCount(edgeSwaps, a2, b2)
                )
                .map(([u, v]) => {
                  const p1 = coords[u];
                  const p2 = coords[v];
                  if (!p1 || !p2) return null;

                  const a = Math.min(u, v);
                  const b = Math.max(u, v);
                  const key = `${a}-${b}`;
                  const swaps = getEdgeSwapCount(edgeSwaps, u, v);
                  const stroke = getSwapEdgeColor(swaps, maxSwaps);
                  const strokeWidth = getSwapStrokeWidth(
                    swaps,
                    maxSwaps,
                    profile.all_to_all
                  );
                  const midX = (p1.x + p2.x) / 2;
                  const midY = (p1.y + p2.y) / 2;

                  return (
                    <g key={key}>
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        strokeLinecap="butt"
                        strokeOpacity={
                          swaps > 0 ? 1 : profile.all_to_all ? 0.55 : 0.95
                        }
                      />
                      {/* Wide transparent hit target for edge tooltip */}
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="transparent"
                        strokeWidth={profile.all_to_all ? 8 : 18}
                        className="cursor-pointer"
                        onPointerEnter={(e) => {
                          if (e.pointerType !== "mouse") return;
                          const pos = toContainerPixels(e, midX, midY);
                          if (!pos) return;
                          setHoveredEdge({
                            qA: a,
                            qB: b,
                            swaps,
                            x: pos.x,
                            y: pos.y,
                            containerWidth: pos.width,
                            source: result,
                          });
                        }}
                        onPointerLeave={(e) => {
                          if (e.pointerType === "mouse") setHoveredEdge(null);
                        }}
                        onClick={(e) => {
                          // Touch has no hover: a tap pins the tooltip, a second tap clears it.
                          e.stopPropagation();
                          const pos = toContainerPixels(e, midX, midY);
                          if (!pos) return;
                          setHoveredEdge((prev) =>
                            prev && prev.source === result && prev.qA === a && prev.qB === b
                              ? null
                              : {
                                  qA: a,
                                  qB: b,
                                  swaps,
                                  x: pos.x,
                                  y: pos.y,
                                  containerWidth: pos.width,
                                  source: result,
                                }
                          );
                        }}
                      />
                    </g>
                  );
                })}

              {/* Physical Qubit Nodes */}
              {Object.entries(coords).map(([qStr, pos]) => {
                const q = Number(qStr);
                const isActive = activeSet.has(q);
                return (
                  <g key={q} transform={`translate(${pos.x}, ${pos.y})`}>
                    {isActive && (
                      <circle
                        r={12}
                        fill="none"
                        stroke="#7d8590"
                        strokeWidth={1}
                        strokeOpacity={0.65}
                      />
                    )}
                    <circle
                      r={9}
                      fill={isActive ? "#e6e8ec" : "#1a1d24"}
                      stroke={isActive ? "#e6e8ec" : "#3a3f4a"}
                      strokeWidth={1}
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                      className={`font-mono text-[9px] font-semibold pointer-events-none ${
                        isActive ? "fill-[#0b0c0e]" : "fill-[#7a818d]"
                      }`}
                    >
                      {q}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {isRefreshing && (
            <span className="pointer-events-none absolute left-3 top-2 text-xs text-muted">
              Compiling
            </span>
          )}

          {/* Edge Hover Tooltip */}
          {hoveredEdge && (
            <div
              className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xs border border-line-strong bg-panel px-2 py-1 text-xs tabular-nums text-ink whitespace-nowrap"
              style={{
                // Keep the ~180px tooltip inside the card on narrow phones.
                left: `${Math.min(
                  Math.max(hoveredEdge.x, 96),
                  Math.max(96, hoveredEdge.containerWidth - 96)
                )}px`,
                top: `${Math.max(32, hoveredEdge.y - 6)}px`,
              }}
            >
              Link q{hoveredEdge.qA} to q{hoveredEdge.qB}:{" "}
              <span
                className={
                  hoveredEdge.swaps > 0
                    ? "text-heat-1 font-semibold"
                    : "text-muted"
                }
              >
                {hoveredEdge.swaps} {hoveredEdge.swaps === 1 ? "SWAP" : "SWAPs"}
              </span>
            </div>
          )}
        </div>

        {/* Card Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5 bg-panel">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[13px] text-muted">
            <span>
              Qubits used{" "}
              <span className="font-mono tabular-nums text-ink">
                {result ? `${activeSet.size}/${profile.num_qubits}` : `--/${profile.num_qubits}`}
              </span>
            </span>
            <span>
              Fidelity{" "}
              <span className="font-mono tabular-nums text-ink">
                {result
                  ? `${(result.noise_estimate.estimated_fidelity * 100).toFixed(1)}%`
                  : "--"}
              </span>
            </span>
          </div>

          <button
            type="button"
            disabled={!result?.compiled_qasm}
            onClick={() => setShowQasmModal(true)}
            className="inline-flex min-h-10 shrink-0 items-center rounded-xs border border-line-strong bg-well px-3 text-[13px] text-ink hover:border-muted hover:bg-raise transition-colors cursor-pointer disabled:cursor-default disabled:opacity-40"
          >
            Native code
          </button>
        </div>
      </div>

      {/* Native QASM Modal */}
      {showQasmModal && result && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${HARDWARE_NAMES[profile.id] ?? profile.name}: native OpenQASM 2.0`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/85 p-3 sm:p-4 overscroll-contain"
          onClick={() => setShowQasmModal(false)}
        >
          <div
            className="flex w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex-col border border-line-strong bg-panel overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-ink truncate">
                  {HARDWARE_NAMES[profile.id] ?? profile.name}: native OpenQASM 2.0
                </h3>
                <span className="block text-[13px] text-muted">
                  Two-qubit gates compiled to <span className="font-mono">{native2q}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-10 items-center rounded-xs border border-line-strong bg-well px-3 text-[13px] text-ink hover:border-muted hover:bg-raise cursor-pointer"
                >
                  {copied ? "Copied" : "Copy code"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowQasmModal(false)}
                  className="inline-flex min-h-10 items-center rounded-xs border border-line-strong bg-well px-3 text-[13px] text-ink hover:border-muted hover:bg-raise cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col p-3 sm:p-4">
              <div className="mb-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-muted">
                <span>Depth <span className="font-mono tabular-nums text-ink">{result.compiled_stats.depth}</span></span>
                <span>One-qubit gates <span className="font-mono tabular-nums text-ink">{result.compiled_stats.single_qubit_gates}</span></span>
                <span>Two-qubit gates <span className="font-mono tabular-nums text-ink">{result.compiled_stats.two_qubit_gates}</span></span>
                <span>SWAPs <span className="font-mono tabular-nums text-ink">{result.swap_count}</span></span>
              </div>
              <pre className="min-h-0 flex-1 sm:max-h-96 overflow-auto overscroll-contain border border-line bg-canvas p-3 font-mono text-xs leading-relaxed text-ink tabular-nums">
                {result.compiled_qasm}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
