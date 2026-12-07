import { Link } from "react-router";
import { useSiteStats } from "../hooks/usePosts";

export function Footer() {
  const { stats } = useSiteStats();
  const reads = stats ? stats.totals.reads : null;

  return (
    <footer className="border-rule bg-tint text-ink-soft border-t px-5 py-5.5 text-center text-xs">
      <p className="font-read mb-3.5 text-[15px] leading-normal italic">
        &ldquo;Being incomplete is what pushes us onward to the next
        something.&rdquo;{" "}
        <span className="text-ink-faint text-[13px] whitespace-nowrap not-italic">
          — Vagabond
        </span>
      </p>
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
        © {new Date().getFullYear()} Shriyash Uncompiled.
      </p>
    </footer>
  );
}
