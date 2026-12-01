import { Link } from "react-router";
import { Panel } from "./Panel";
import type { SiteStats } from "../hooks/usePosts";
import { todaysHoroscope } from "../utils/postUtils";
import { useAbout } from "../hooks/useAbout";

// the text comes from the About page settings in the CMS
export function HirePanel({ on }: { on: "home" | "post" }) {
  const { about } = useAbout();
  const blurb = on === "home" ? about?.homeHireBlurb : about?.postHireBlurb;
  return (
    <Panel
      title={
        <>
          Hire Shriyash{" "}
          <span className="stamp stamp-on-bar ml-1.5 align-[1px]">AUTHOR</span>
        </>
      }
    >
      <div className="p-2.5">
        <p className="mb-2">
          {blurb ?? "Open to internships and junior roles."}
        </p>
        <Link className="btn" to="/about#hire" viewTransition>
          Contact Shriyash »
        </Link>
      </div>
    </Panel>
  );
}

export function SiteStatsPanel({ totals: t }: { totals: SiteStats["totals"] }) {
  const rows: [string, string, "up" | "down"][] = [
    ["READS", t.reads.toLocaleString(), "up"],
    ["LOVES", t.loves.toLocaleString(), "up"],
    ["COMMENTS", t.comments.toLocaleString(), "up"],
    ["BUGS FIXED", "3", "up"],
    ["BUGS CREATED", "7", "down"],
    ["HOURS OF SLEEP", "4.5", "down"],
  ];
  return (
    <Panel title="Site Stats" aside="refreshed live-ish">
      <div className="p-2.5">
        {rows.map(([label, value, dir]) => (
          <div
            key={label}
            className="border-dot flex justify-between border-b border-dotted py-1 font-mono text-xs tabular-nums last-of-type:border-b-0"
          >
            <span>{label}</span>
            <span className={dir === "up" ? "text-up" : "text-down"}>
              {value}
            </span>
          </div>
        ))}
        <p className="field-hint mt-1.5">
          The top three are real. The rest came from a rubber duck.
        </p>
      </div>
    </Panel>
  );
}

export function HoroscopePanel() {
  const { text, port } = todaysHoroscope();
  return (
    <Panel title="Your Build Horoscope">
      <div className="p-2.5">
        <p className="font-read mb-2 text-sm italic">{text}</p>
        <p className="field-hint">Lucky port: {port}</p>
      </div>
    </Panel>
  );
}
