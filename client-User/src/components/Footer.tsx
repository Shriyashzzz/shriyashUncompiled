import { Link } from "react-router";
import { useSiteStats } from "../hooks/usePosts";

export function Footer() {
  const { stats } = useSiteStats();
  const reads = stats ? stats.totals.reads : null;

  return (
    <footer className="border-site-line bg-panel text-ink-soft border-t px-4.5 pt-3.5 pb-4 text-center text-xs">
      <nav
        aria-label="Footer"
        className="[&>*+*]:border-dot mb-2.5 flex flex-wrap justify-center gap-y-1 [&>*+*]:ml-2 [&>*+*]:border-l [&>*+*]:pl-2"
      >
        <Link to="/" viewTransition>
          Home
        </Link>
        <Link to="/about" viewTransition>
          About
        </Link>
        <Link to="/about#hire" viewTransition>
          Hire me
        </Link>
        <Link to="/feedback" viewTransition>
          Feedback
        </Link>
        <a href="/api/rss.xml">RSS feed</a>
      </nav>

      {reads !== null && (
        <p>
          You are visitor{" "}
          <span className="hit-counter">{String(reads).padStart(7, "0")}</span>
        </p>
      )}
      <p className="mt-2.5">
        © {new Date().getFullYear()} Shriyash Uncompiled. A dev blog,
        hand-coded, never compiled. *Downtime not measured, on purpose.
      </p>
    </footer>
  );
}
