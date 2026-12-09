"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { BenchmarkInfo, RoutingStrategy } from "@/lib/types";

interface CircuitControlsProps {
  benchmarks: BenchmarkInfo[];
  activePresetId: string | null;
  strategy: RoutingStrategy;
  qasm: string;
  isCompiling: boolean;
  isWaking: boolean;
  error: string | null;
  onSelectPreset: (benchmarkId: string) => void;
  onChangeStrategy: (strategy: RoutingStrategy) => void;
  onChangeQasm: (qasm: string) => void;
  onCompileQasm: () => void;
  /** Present only when the last error was a connection problem worth retrying. */
  onRetry?: () => void;
}

/** The four circuits behind the headline routing results, always one tap away. */
export const PRIMARY_PRESETS: { id: string; label: string }[] = [
  { id: "qft_5", label: "5q QFT" },
  { id: "ghz_10", label: "10q GHZ" },
  { id: "qaoa_6", label: "6q QAOA" },
  { id: "grover_4", label: "4q Grover" },
];

/** The other backend circuits, smallest first, in the same "Nq Name" pattern. */
export const MORE_PRESETS: { id: string; label: string; text: string }[] = [
  { id: "bell_2", label: "2q Bell", text: "Two entangled qubits, the simplest test" },
  { id: "grover_3", label: "3q Grover", text: "Search that marks the answer 101 with Toffoli gates" },
  { id: "adder_4", label: "4q Adder", text: "Adds bits with Toffoli gates" },
  { id: "qft_4", label: "4q QFT", text: "Fourier transform ending in qubit-reversing SWAPs" },
  { id: "ghz_5", label: "5q GHZ", text: "One qubit entangles four others in a star" },
  { id: "qft_6", label: "6q QFT", text: "Fourier transform where every qubit meets every other" },
  { id: "vqe_6", label: "6q VQE", text: "Variational circuit with ring and long-range links" },
  { id: "ghz_9", label: "9q GHZ chain", text: "Nine qubits entangled one after another" },
];

export function presetLabel(id: string | null): string | null {
  if (!id) return null;
  return (
    PRIMARY_PRESETS.find((p) => p.id === id)?.label ??
    MORE_PRESETS.find((p) => p.id === id)?.label ??
    null
  );
}

const chipBase =
  "inline-flex min-h-10 pointer-coarse:min-h-11 items-center justify-center gap-1.5 rounded-xs border px-3 font-mono text-[13px] tabular-nums whitespace-nowrap transition-colors cursor-pointer disabled:cursor-default";
const chipOff =
  "border-line-strong bg-well text-ink hover:border-muted hover:bg-raise disabled:opacity-50 disabled:hover:border-line-strong disabled:hover:bg-well";
const chipOn = "border-ink bg-ink text-canvas font-medium";

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      aria-hidden="true"
      className={open ? "rotate-180" : ""}
    >
      <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function MoreCircuits({
  activePresetId,
  disabled,
  descriptions,
  onSelect,
}: {
  activePresetId: string | null;
  disabled: boolean;
  descriptions: Record<string, string>;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const listId = useId();

  const active = MORE_PRESETS.find((p) => p.id === activePresetId);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const openMenu = () => {
    const current = MORE_PRESETS.findIndex((p) => p.id === activePresetId);
    setFocusIndex(current >= 0 ? current : 0);
    setOpen(true);
  };

  const choose = (id: string) => {
    setOpen(false);
    buttonRef.current?.focus();
    onSelect(id);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusIndex((i) => (i + 1) % MORE_PRESETS.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusIndex((i) => (i - 1 + MORE_PRESETS.length) % MORE_PRESETS.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusIndex(MORE_PRESETS.length - 1);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="sm:relative">
      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={listId}
        aria-pressed={Boolean(active)}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            openMenu();
          }
        }}
        className={`${chipBase} ${active ? chipOn : chipOff}`}
      >
        {active ? active.label : <span className="font-sans">More circuits</span>}
        <Chevron open={open} />
      </button>

      {open && (
        <div
          id={listId}
          role="group"
          aria-label="More circuits"
          onKeyDown={onListKey}
          className="absolute inset-x-0 top-full z-30 mt-1.5 border border-line-strong bg-panel py-1 sm:right-auto sm:w-[22rem]"
        >
          {MORE_PRESETS.map((preset, index) => {
            const isActive = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                ref={(el) => {
                  optionRefs.current[index] = el;
                }}
                type="button"
                aria-pressed={isActive}
                tabIndex={index === focusIndex ? 0 : -1}
                title={descriptions[preset.id]}
                onClick={() => choose(preset.id)}
                onFocus={() => setFocusIndex(index)}
                className={`grid w-full grid-cols-[6.75rem_minmax(0,1fr)] items-baseline gap-x-3 px-3 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-offset-[-2px] ${
                  isActive ? "bg-ink text-canvas" : "text-ink hover:bg-raise"
                }`}
              >
                <span className="font-mono text-[13px] tabular-nums">{preset.label}</span>
                <span className={`text-[13px] leading-snug ${isActive ? "text-canvas/80" : "text-muted"}`}>
                  {preset.text}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function CircuitControls({
  benchmarks,
  activePresetId,
  strategy,
  qasm,
  isCompiling,
  isWaking,
  error,
  onSelectPreset,
  onChangeStrategy,
  onChangeQasm,
  onCompileQasm,
  onRetry,
}: CircuitControlsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const descriptions = Object.fromEntries(benchmarks.map((b) => [b.id, b.description]));
  const qasmId = useId();

  return (
    <div className="bg-panel">
      <div className="flex flex-col gap-x-6 gap-y-3 px-4 py-3 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-labelledby="circuit-label" className="relative min-w-0">
          <span id="circuit-label" className="mb-1.5 block text-[13px] text-muted">
            Circuit
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PRIMARY_PRESETS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  title={descriptions[preset.id]}
                  disabled={isCompiling}
                  aria-pressed={isActive}
                  onClick={() => onSelectPreset(preset.id)}
                  className={`${chipBase} ${isActive ? chipOn : chipOff}`}
                >
                  {preset.label}
                </button>
              );
            })}
            <MoreCircuits
              activePresetId={activePresetId}
              disabled={isCompiling}
              descriptions={descriptions}
              onSelect={onSelectPreset}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <div role="group" aria-labelledby="router-label">
            <span id="router-label" className="mb-1.5 block text-[13px] text-muted">
              Router
            </span>
            <div className="inline-flex rounded-xs border border-line-strong bg-well">
              {(
                [
                  ["greedy", "Greedy"],
                  ["lookahead", "Lookahead (SABRE)"],
                ] as const
              ).map(([value, label]) => {
                const isActive = strategy === value;
                return (
                  <button
                    key={value}
                    type="button"
                    disabled={isCompiling}
                    aria-pressed={isActive}
                    onClick={() => onChangeStrategy(value)}
                    className={`min-h-10 pointer-coarse:min-h-11 rounded-xs px-3 text-[13px] whitespace-nowrap transition-colors cursor-pointer disabled:cursor-default ${
                      isActive
                        ? "bg-ink font-medium text-canvas"
                        : "text-ink hover:bg-raise disabled:opacity-50 disabled:hover:bg-transparent"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls={qasmId}
            className={`inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-2 rounded-xs border px-3 text-[13px] whitespace-nowrap transition-colors cursor-pointer ${
              drawerOpen
                ? "border-ink bg-raise text-ink"
                : "border-line-strong bg-well text-ink hover:border-muted hover:bg-raise"
            }`}
          >
            {drawerOpen ? "Hide OpenQASM" : "Edit OpenQASM"}
            <Chevron open={drawerOpen} />
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div id={qasmId} className="border-t border-line bg-well px-4 py-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label htmlFor={`${qasmId}-text`} className="text-[13px] text-muted">
              <span className="block text-ink">OpenQASM 2.0 source, up to 16 qubits</span>
              Edit the code or paste your own, then compile. It replaces the selected circuit.
            </label>
            <button
              type="button"
              disabled={isCompiling}
              onClick={onCompileQasm}
              className="inline-flex min-h-10 items-center rounded-xs border border-ink bg-ink px-4 text-[13px] font-semibold text-canvas transition-colors hover:bg-[#f1f2f4] cursor-pointer disabled:cursor-default disabled:opacity-60"
            >
              {isCompiling ? "Compiling" : "Compile circuit"}
            </button>
          </div>
          <textarea
            id={`${qasmId}-text`}
            value={qasm}
            onChange={(e) => onChangeQasm(e.target.value)}
            spellCheck={false}
            rows={9}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            placeholder={'OPENQASM 2.0;\ninclude "qelib1.inc";\nqreg q[4];\nh q[0];\ncx q[0],q[1];'}
            className="mt-3 w-full rounded-xs border border-line-strong bg-panel p-3 font-mono text-base leading-relaxed text-ink placeholder:text-faint focus:border-muted focus:outline-none md:text-[13px] resize-y"
          />
        </div>
      )}

      {isWaking && (
        <div role="status" className="border-t border-line bg-well px-4 py-2.5 text-[13px] text-muted">
          <span className="text-ink">Waking the compiler server.</span> It sleeps when nobody is
          using it, so this can take up to a minute.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-alert-line bg-alert-bg px-4 py-2.5 text-[13px] text-alert"
        >
          <span className="min-w-0 break-words">
            <span className="font-semibold">
              {onRetry ? "Server unreachable." : "Could not compile."}
            </span>{" "}
            {error}
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isCompiling}
              className="inline-flex min-h-10 shrink-0 items-center rounded-xs border border-line-strong bg-canvas px-3.5 text-[13px] text-ink hover:border-muted cursor-pointer disabled:opacity-50"
            >
              Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
