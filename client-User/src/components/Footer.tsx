import { Link } from "react-router";
import { useSiteStats } from "../hooks/usePosts";

const BADGES: { top: string; bottom: string; tone: string }[] = [
  { top: "Hand", bottom: "coded", tone: "" },
  { top: "React", bottom: "19 inside", tone: "blue" },
  { top: "No", bottom: "paywall", tone: "mint" },
  { top: "View", bottom: "at 1024×768", tone: "coral" },
];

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
          Hire this portal
        </Link>
        <Link to="/feedback" viewTransition>
          Feedback
        </Link>
        <span>RSS (coming in Netscape 7)</span>
      </nav>

      <div
        className="my-2.5 flex flex-wrap justify-center gap-1.5"
        aria-label="Badges"
      >
        {BADGES.map((b) => (
          <span key={b.top} className={`badge88 ${b.tone}`}>
            <b>{b.top}</b>
            <span>{b.bottom}</span>
          </span>
        ))}
      </div>

      {reads !== null && (
        <p>
          You are visitor{" "}
          <span className="hit-counter">{String(reads).padStart(7, "0")}</span>{" "}
          <span className="field-hint">(real page views, honest)</span>
        </p>
      )}
      <p className="mt-2">
        Proud member of the{" "}
        <a href="https://www.theodinproject.com/">The Odin Project</a> learners
        webring
      </p>
      <p className="mt-2.5">
        © 1999–{new Date().getFullYear()} Shriyash Uncompiled. Hand-coded, never
        compiled. *Downtime not measured, on purpose.
      </p>
    </footer>
  );
}
