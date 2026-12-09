import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist on QRoute. Go back to the compiler workbench.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink overflow-x-hidden">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-md">
          <p className="font-mono text-sm tabular-nums text-muted">404</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            No route to this page
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            The address does not match any page on QRoute. The workbench is one click away.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex min-h-11 items-center rounded-xs border border-ink bg-ink px-4 text-sm font-semibold text-canvas transition-colors hover:bg-[#f1f2f4]"
          >
            Open the workbench
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
