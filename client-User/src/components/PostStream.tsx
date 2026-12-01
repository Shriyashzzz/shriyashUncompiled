import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { HeartFilledIcon } from "@radix-ui/react-icons";
import type { PostSummary } from "../hooks/usePosts";
import { usePlainExcerpt } from "../hooks/usePlainExcerpt";
import { postNumber } from "../utils/postUtils";
import { Panel } from "./Panel";

interface PostStreamProps {
  title: ReactNode;
  aside?: ReactNode;
  posts: PostSummary[];
  // the first post shows its opening markdown (images, code) instead of a short excerpt
  withLead?: boolean;
  isNew?: (p: PostSummary) => boolean;
  readPosts: Set<number>;
  children?: ReactNode; // e.g. a "load more" button under the list
}

const dayKey = (iso: string) => new Date(iso).toDateString();

const longDate = (iso: string) =>
  new Date(iso)
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();

// the excerpt is cut at a fixed length, so end it on a whole word
const trimExcerpt = (markdown: string) => {
  if (markdown.length < 600) return markdown;
  const cut = markdown.slice(0, markdown.lastIndexOf(" "));
  return `${cut.trimEnd()}…`;
};

// highlight.js is big, so it's loaded after the page shows up instead of
// blocking it. code in the lead excerpt renders plain first, then gets its colors
// (only colors change, so nothing on the page moves)
type RehypePlugin = typeof import("rehype-highlight").default;
let highlightPromise: Promise<RehypePlugin> | null = null;
function useRehypeHighlight(): RehypePlugin | null {
  const [plugin, setPlugin] = useState<RehypePlugin | null>(null);
  useEffect(() => {
    let alive = true;
    highlightPromise ??= import("rehype-highlight").then((m) => m.default);
    highlightPromise.then((p) => alive && setPlugin(() => p));
    return () => {
      alive = false;
    };
  }, []);
  return plugin;
}

// a list of posts grouped under yellow date bars, the way old blogs did it
export function PostStream({
  title,
  aside,
  posts,
  withLead = false,
  isNew = () => false,
  readPosts,
  children,
}: PostStreamProps) {
  return (
    <Panel title={title} aside={aside}>
      {posts.map((p, i) => {
        const newDay =
          i === 0 || dayKey(p.createdAt) !== dayKey(posts[i - 1].createdAt);
        return (
          <div key={p.id}>
            {newDay && <p className="date-bar">{longDate(p.createdAt)}</p>}
            <DatedPost
              post={p}
              lead={withLead && i === 0}
              isNew={isNew(p)}
              isRead={readPosts.has(p.id)}
              divider={!newDay}
            />
          </div>
        );
      })}
      {children}
    </Panel>
  );
}

function DatedPost({
  post,
  lead,
  isNew,
  isRead,
  divider,
}: {
  post: PostSummary;
  lead: boolean;
  isNew: boolean;
  isRead: boolean;
  divider: boolean; // same day as the post above, so no date bar separates them
}) {
  const plain = usePlainExcerpt(post.excerpt);
  const rehypeHighlight = useRehypeHighlight();
  const href = `/viewpost/${post.id}`;
  const comments = post._count.comments;

  return (
    <article
      className={`px-4 pt-4 pb-3.5 ${divider ? "border-panel-line border-t-2" : ""}`}
    >
      <p className="meta mb-1">
        POST {postNumber(post.id)}
        {isNew && <span className="blinkie ml-1.5">NEW!</span>}
      </p>
      <h3
        className={`font-display leading-[1.02] font-extrabold tracking-[-0.02em] text-balance [font-stretch:82%] ${lead ? "text-[30px]" : "text-[22px]"}`}
      >
        <Link
          to={href}
          viewTransition
          className="text-ink no-underline hover:underline"
        >
          {post.title}
        </Link>
      </h3>

      {lead ? (
        <div className="article-prose excerpt-prose mt-2.5">
          <Markdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={
              rehypeHighlight
                ? [rehypeSanitize, rehypeHighlight]
                : [rehypeSanitize]
            }
          >
            {trimExcerpt(post.excerpt)}
          </Markdown>
        </div>
      ) : (
        plain && (
          <p className="font-read text-ink-soft mt-2 line-clamp-3 max-w-[36em] text-base leading-relaxed">
            {plain}
            {post.excerpt.length >= 600 && "…"}
          </p>
        )
      )}

      <p className="meta border-dot mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dotted pt-2">
        {post.readMinutes && <span>{post.readMinutes} min read</span>}
        <span>{post.viewCount.toLocaleString()} reads</span>
        <span className="inline-flex items-center gap-1">
          <HeartFilledIcon aria-hidden="true" />
          {post._count.loves}
          <span className="sr-only">loves</span>
        </span>
        <Link to={`${href}#guestbook`} viewTransition>
          {comments} {comments === 1 ? "comment" : "comments"}
        </Link>
        {isRead && <span className="stamp">READ ✓</span>}
        <Link to={href} viewTransition className="ml-auto font-bold">
          Read the rest »
        </Link>
      </p>
    </article>
  );
}
