"use client";

import { useEffect, useState } from "react";
import { HowItWorks } from "@/components/HowItWorks";
import { IntroLayout } from "@/components/Intro";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { TopologySkeleton } from "@/components/TopologyGraph";
import { WARMUP_BUDGET_MS, WARMUP_EXPECTED_MS, type BackendWarmup } from "@/lib/useBackendWarmup";

const SKELETON_IDS = ["sc_16", "ion_16", "na_16"];

/** Below this, a fast answer just looks like a normal skeleton load. */
const QUIET_PERIOD_MS = 1_200;

function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function WarmupScreen({ warmup }: { warmup: BackendWarmup }) {
  const { status, elapsedMs, attempts, lastError, retry } = warmup;
  const failed = status === "failed";
  const showDetails = failed || elapsedMs >= QUIET_PERIOD_MS;
  const slow = elapsedMs > WARMUP_EXPECTED_MS;

  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const progress = failed ? 1 : Math.min(elapsedMs / WARMUP_EXPECTED_MS, 0.95);

  const headerStatus = failed
    ? "Compiler server offline"
    : showDetails
      ? "Waking the compiler server"
      : "Connecting to the compiler server";

  let title: string;
  let body: string;
  if (failed) {
    title = "The compiler server did not respond";
    body = offline
      ? "Your device is offline. Reconnect to the internet and try again."
      : `No answer after ${WARMUP_BUDGET_MS / 60_000} minutes of trying. The server may be restarting. Try again in a minute.`;
  } else if (offline) {
    title = "Waiting for a connection";
    body =
      "Your device is offline. QRoute will keep trying and open as soon as you are back online.";
  } else {
    title = "Waking up the compiler server";
    body = slow
      ? "This is taking longer than usual. Still trying, and the dashboard will open the moment the server answers."
      : "QRoute compiles circuits on a server that sleeps after 15 minutes without visitors. Waking it usually takes under a minute, and the dashboard opens on its own once it answers.";
  }

  return (
    <div className="min-h-screen bg-canvas text-ink overflow-x-hidden">
      <SiteHeader status={headerStatus} />

      <main className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <IntroLayout
          workbench={
            <section
              aria-label="Compiler workbench"
              className="border border-line bg-panel divide-y divide-line"
            >
              <div role="status" aria-live="polite" className="bg-well px-4 py-6 sm:py-7">
                {showDetails ? (
                  <div className="max-w-xl">
                    <h2 className="text-base font-semibold tracking-tight text-ink sm:text-lg">
                      {title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>

                    <div
                      className="mt-5 h-[3px] w-full bg-[#1a1d24]"
                      role="progressbar"
                      aria-label="Server warm-up progress"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress * 100)}
                    >
                      <div
                        className={`h-full transition-[width] duration-300 ease-linear ${
                          failed ? "bg-alert" : "bg-ink"
                        }`}
                        style={{ width: `${progress * 100}%` }}
                      />
                    </div>

                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-muted">
                      <div className="flex gap-2">
                        <dt>Waiting</dt>
                        <dd className="font-mono tabular-nums text-ink">
                          {formatClock(elapsedMs)}
                        </dd>
                      </div>
                      <div className="flex gap-2">
                        <dt>Attempt</dt>
                        <dd className="font-mono tabular-nums text-ink">{attempts}</dd>
                      </div>
                    </dl>

                    {failed && (
                      <div className="mt-5 border-t border-line pt-4">
                        {lastError && (
                          <p className="mb-3 text-[13px] text-alert break-words">
                            Last error: {lastError}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={retry}
                          className="inline-flex min-h-11 items-center justify-center rounded-xs border border-ink bg-ink px-4 text-[13px] font-semibold text-canvas transition-colors hover:bg-[#f1f2f4] cursor-pointer"
                        >
                          Try again
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="max-w-xl space-y-3"
                    aria-label="Connecting to the compiler server"
                  >
                    <div className="h-5 w-64 max-w-full bg-[#1a1d24] animate-pulse" />
                    <div className="h-3 w-full bg-[#1a1d24] animate-pulse" />
                    <div className="h-3 w-4/5 bg-[#1a1d24] animate-pulse" />
                  </div>
                )}
              </div>

              <div
                className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-line"
                aria-hidden="true"
              >
                {SKELETON_IDS.map((id) => (
                  <TopologySkeleton key={id} id={id} />
                ))}
              </div>
            </section>
          }
        />

        <HowItWorks />
      </main>

      <SiteFooter />
    </div>
  );
}
