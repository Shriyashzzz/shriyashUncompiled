import { useState } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";
import {
  ArrowUpIcon,
  ChatBubbleIcon,
  CheckIcon,
  Link2Icon,
} from "@radix-ui/react-icons";
import { LovePost } from "./LovePost";
import { Panel } from "./Panel";

interface PostInteractParams {
  commentBoxRef: RefObject<HTMLTextAreaElement | null>;
  postId: number;
  loveCount: number | null;
  commentCount: number;
  setPostLoveNum: Dispatch<SetStateAction<number | null>>;
}

export function PostInteractToolBox({
  commentBoxRef,
  postId,
  loveCount,
  commentCount,
  setPostLoveNum,
}: PostInteractParams) {
  const [copied, setCopied] = useState(false);

  const onCommentIntent = () => {
    const box = commentBoxRef.current;
    if (!box) return;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
    box.focus({ preventScroll: true });
  };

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
    <Panel title="Toolbox">
      <div className="grid gap-1.5 p-2.5">
        <LovePost
          postId={postId}
          loveCount={loveCount}
          setPostLoveNum={setPostLoveNum}
        />
        <button
          className="btn btn-ghost w-full justify-start"
          onClick={onCommentIntent}
        >
          <ChatBubbleIcon /> Comment · {commentCount}
        </button>
        <button
          className="btn btn-ghost w-full justify-start"
          onClick={copyLink}
        >
          {copied ? <CheckIcon /> : <Link2Icon />}{" "}
          {copied ? "Link copied!" : "Copy link"}
        </button>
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
