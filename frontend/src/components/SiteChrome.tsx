import Link from "next/link";
import type { ReactNode } from "react";
import { CurrentYear } from "@/components/CurrentYear";
import { Wordmark } from "@/components/Logo";

const linkClass =
  "inline-flex min-h-11 items-center text-sm text-muted underline decoration-line-strong hover:text-ink hover:decoration-ink transition-colors";

export function SiteHeader({
  status,
  onHome,
}: {
  /** Live compiler status, shown on the right. */
  status?: ReactNode;
  /** On the workbench the logo also puts the default circuit back. */
  onHome?: () => void;
}) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={onHome}
          aria-label="QRoute home"
          className="flex min-h-11 items-center rounded-xs"
        >
          <Wordmark />
        </Link>
        <div className="flex min-w-0 items-center gap-4">
          {status && (
            <span
              aria-live="polite"
              className="hidden min-w-0 truncate text-sm text-muted sm:inline"
            >
              {status}
            </span>
          )}
          <a href="https://www.saaryan.com" className={linkClass}>
            saaryan.com
          </a>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p className="text-sm text-muted">
          &copy; <CurrentYear /> Aaryan Sharma. Designed and built by{" "}
          <a href="https://www.saaryan.com" className="text-ink underline decoration-line-strong hover:decoration-ink">
            Aaryan Sharma
          </a>
          .
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          <a href="https://github.com/sharmaaaryan4012/qroute" className={linkClass}>
            Source on GitHub
          </a>
          <Link href="/terms" className={linkClass}>
            Terms
          </Link>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
