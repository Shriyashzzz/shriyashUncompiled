import { useEffect, useState } from "react";
import { Link } from "react-router";
import { remark } from "remark";
import strip from "strip-markdown";
import type { PostSummary } from "../hooks/usePosts";
import { postNumber, shortDate, thumbColor } from "../utils/postUtils";

interface PreviewPostProps {
  post: PostSummary;
  isNew?: boolean;
  isRead?: boolean;
}

// one row in the post list: number tile, title, short excerpt, counts
export function PreviewPost({
  post,
  isNew = false,
  isRead = false,
}: PreviewPostProps) {
  const [excerpt, setExcerpt] = useState("");

  useEffect(() => {
    let alive = true;
    remark()
      .use(strip)
      .process(post.excerpt)
      .then((file) => {
        if (!alive) return;
        // strip-markdown leaves html entities like &#x20; in the text, decode them
        const text =
          new DOMParser().parseFromString(String(file), "text/html").body
            .textContent ?? "";
        setExcerpt(text.replace(/\s+/g, " ").trim());
      });
    return () => {
      alive = false;
    };
  }, [post.excerpt]);

  const href = `/viewpost/${post.id}`;
  const comments = post._count.comments;

  return (
    <article className="border-rule grid grid-cols-[96px_minmax(0,1fr)] gap-3 border-t p-2.5 first:border-t-0 sm:grid-cols-[150px_minmax(0,1fr)]">
      <Link
        to={href}
        viewTransition
        tabIndex={-1}
        aria-hidden="true"
        className="post-thumb h-[72px] sm:h-[86px]"
        style={{ background: thumbColor(post.id) }}
      >
        <span>
          <b>{postNumber(post.id)}</b>
          {shortDate(post.createdAt)}
        </span>
      </Link>
      <div className="min-w-0">
        <Link
          to={href}
          viewTransition
          className="mb-1 block font-mono text-[15px] leading-snug font-bold visited:text-[var(--visited)]"
        >
          {post.title}
          {isNew && <span className="blinkie ml-1.5">NEW!</span>}
        </Link>
        <p className="text-ink-soft line-clamp-2 max-w-[58ch]">{excerpt}</p>
        <p className="meta mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span>{post.viewCount.toLocaleString()} reads</span>
          <span>{post._count.loves} loves</span>
          <span>
            {comments} {comments === 1 ? "comment" : "comments"}
          </span>
          {isRead && <span className="stamp">READ ✓</span>}
        </p>
      </div>
    </article>
  );
}
