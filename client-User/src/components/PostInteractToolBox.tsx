import type { RefObject } from "react";
import {
  ArrowUpIcon,
  ChatBubbleIcon,
  CheckIcon,
  Link2Icon,
} from "@radix-ui/react-icons";
import { useState } from "react";
import { LoveButton, type Love } from "./LovePost";
import { Panel } from "./Panel";

interface PostInteractParams {
  commentBoxRef: RefObject<HTMLTextAreaElement | null>;
  love: Love;
  loveCount: number | null;
  commentCount: number;
}

export function PostInteractToolBox({
  commentBoxRef,
  love,
  loveCount,
  commentCount,
}: PostInteractParams) {
  const onCommentIntent = () => {
    const box = commentBoxRef.current;
    if (!box) return;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    box.focus({ preventScroll: true });
  };

  return (
    <Panel title="Toolbox">
      <div className="grid gap-1.5 p-2.5">
        <LoveButton love={love} count={loveCount} />
        <button
          className="btn btn-ghost w-full justify-start"
          onClick={onCommentIntent}
        >
          <ChatBubbleIcon /> Comment · {commentCount}
        </button>
        <CopyLinkButton className="btn btn-ghost w-full justify-start" />
        <button
          className="btn btn-ghost w-full justify-start"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUpIcon /> Back to top
        </button>
      </div>
    </Panel>
  );
}

// copies this page's address, says so for two seconds
export function CopyLinkButton({ className }: { className: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button className={className} onClick={copyLink}>
      {copied ? <CheckIcon /> : <Link2Icon />}{" "}
      {copied ? (
        <>
          <span className="sm:hidden">Copied!</span>
          <span className="max-sm:hidden">Link copied!</span>
        </>
      ) : (
        <>
          <span className="sm:hidden">Copy</span>
          <span className="max-sm:hidden">Copy link</span>
        </>
      )}
    </button>
  );
}
