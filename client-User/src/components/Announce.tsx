import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRightIcon, Cross2Icon } from "@radix-ui/react-icons";
import { useSiteStats } from "../hooks/usePosts";
import { postNumber } from "../utils/postUtils";

const DISMISS_KEY = "uncompiled_announce_dismissed";
const LATEST_KEY = "uncompiled_announce_latest";

type Latest = { id: number; title: string };

// last seen newest post, so the bar can render immediately instead of
// appearing after the stats request and shoving the page down
function readCachedLatest(): Latest | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(LATEST_KEY) ?? "null");
    return typeof v?.id === "number" && typeof v?.title === "string"
      ? v
      : undefined;
  } catch {
    return undefined;
  }
}

// yellow bar linking to the newest post. closing it hides it until the next post
export function Announce() {
  const { stats } = useSiteStats();
  const fresh = stats?.latest[0];
  const [cached] = useState(readCachedLatest);
  const latest: Latest | undefined = fresh ?? cached;

  useEffect(() => {
    if (fresh)
      localStorage.setItem(
        LATEST_KEY,
        JSON.stringify({ id: fresh.id, title: fresh.title }),
      );
  }, [fresh]);
  const [dismissed, setDismissed] = useState(() =>
    localStorage.getItem(DISMISS_KEY),
  );

  if (!latest || dismissed === String(latest.id)) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(latest.id));
    setDismissed(String(latest.id));
  };

  return (
    <div
      role="region"
      aria-label="Announcement"
      className="bg-yellow text-navy flex items-center gap-2.5 border-b border-[var(--yellow-edge)] py-1.5 pr-3 pl-4.5 text-xs"
    >
      <p className="mx-auto text-center">
        <span className="blinkie mr-1.5">NEW!</span>
        Post {postNumber(latest.id)} just dropped:{" "}
        <Link
          to={`/viewpost/${latest.id}`}
          viewTransition
          className="text-navy font-bold"
        >
          {latest.title}{" "}
          <ArrowRightIcon aria-hidden="true" className="inline align-[-2px]" />
        </Link>{" "}
        Best viewed with your eyes.
      </p>
      <button
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className="text-navy hover:bg-navy/10 grid place-items-center p-1"
      >
        <Cross2Icon />
      </button>
    </div>
  );
}
