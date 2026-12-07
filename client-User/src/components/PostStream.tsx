import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router";
import { HeartFilledIcon } from "@radix-ui/react-icons";
import type { PostSummary } from "../hooks/usePosts";
import { usePlainExcerpt } from "../hooks/usePlainExcerpt";
import { postNumber } from "../utils/postUtils";
import { Panel } from "./Panel";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

interface PostStreamProps {
  id?: string;
  title: ReactNode;
  aside?: ReactNode;
  posts: PostSummary[];
  // latest: one big card, then the rest as smaller cards side by side
  // archive: one line per post
  variant: "latest" | "archive";
  readPosts: Set<number>;
  children?: ReactNode; // e.g. a "load more" button under the list
}

// colors for the top strip of the smaller cards, in order
const CARD_TONES = ["var(--coral)", "var(--mint)", "var(--gold)", "var(--lav)"];

const tone = (color: string) => ({ "--card-tone": color }) as CSSProperties;

const longDate = (iso: string) =>
  new Date(iso)
    .toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    })
    .toUpperCase();

const monthYear = (iso: string) =>
  new Date(iso)
    .toLocaleDateString("en-US", { month: "long", year: "numeric" })
    .toUpperCase();

const shortDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

const archiveDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

export function PostStream({
  id,
  title,
  aside,
  posts,
  variant,
  readPosts,
  children,
}: PostStreamProps) {
  if (variant === "archive") {
    return (
      <Panel id={id} className="scroll-mt-2.5" title={title} aside={aside}>
        <ul className="px-3">
          {posts.map((p) => (
            <li key={p.id} className="border-rule border-b last:border-b-0">
              <Link
                to={`/viewpost/${p.id}`}
                viewTransition
                className="archive-row"
              >
                <span className="text-ink-faint font-mono text-xs whitespace-nowrap">
                  {archiveDate(p.createdAt)}
                </span>
                <span className="archive-title">{p.title}</span>
                <span className="text-ink-faint font-mono text-xs whitespace-nowrap">
                  {p.readMinutes ? `${p.readMinutes} min` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {children}
      </Panel>
    );
  }

  const [lead, ...rest] = posts;
  return (
    <Panel id={id} className="scroll-mt-2.5" title={title} aside={aside}>
      {lead && (
        <>
          <p className="date-bar">{longDate(lead.createdAt)}</p>
          <div className="bg-tint p-2.5 sm:p-3.5">
            <FeaturePost post={lead} />
          </div>
        </>
      )}
      {rest.length > 0 && (
        <>
          <p className="date-bar">{monthYear(rest[0].createdAt)}</p>
          <div className="bg-tint grid gap-2.5 p-2.5 sm:grid-cols-2 sm:gap-5 sm:p-3.5">
            {rest.map((p, i) => (
              <PostCard
                key={p.id}
                post={p}
                color={CARD_TONES[i % CARD_TONES.length]}
                isRead={readPosts.has(p.id)}
              />
            ))}
          </div>
        </>
      )}
      {children}
    </Panel>
  );
}

function FeaturePost({ post }: { post: PostSummary }) {
  const plain = usePlainExcerpt(post.excerpt);
  const comments = post._count.comments;

  return (
    <Link to={`/viewpost/${post.id}`} viewTransition className="post-feature">
      <p className="text-ink-faint flex flex-wrap items-center gap-2.5 font-mono text-xs">
        <span className="post-tag" style={tone("var(--sky)")}>
          POST {postNumber(post.id)}
        </span>
        {post.readMinutes && <span>{post.readMinutes} min read</span>}
      </p>
      <h3 className="font-display mt-3 text-[28px] leading-[1.04] font-extrabold tracking-[-0.025em] text-balance [font-stretch:84%] sm:text-[34px]">
        {post.title}
      </h3>
      {plain && (
        <p className="font-read text-ink-soft mt-3 line-clamp-3 max-w-[34em] text-lg leading-relaxed">
          {plain}
        </p>
      )}
      {post.authorNote && (
        <p className="bg-tint text-ink font-read mt-4 flex max-w-[34em] items-start gap-2.5 border-l-4 border-[var(--gold)] px-3.5 py-2.5 text-[15px] leading-normal italic">
          <img
            src={AuthorIcon}
            alt=""
            className="mt-px size-6.5 flex-none rounded-full object-cover"
          />
          <span>
            <span className="sr-only">Note from Shriyash: </span>
            {post.authorNote}
          </span>
        </p>
      )}
      <p className="text-ink-faint mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
        <span>{post.viewCount.toLocaleString()} reads</span>
        <span className="inline-flex items-center gap-1">
          <HeartFilledIcon aria-hidden="true" />
          {post._count.loves}
          <span className="sr-only">loves</span>
        </span>
        <span>
          {comments} {comments === 1 ? "comment" : "comments"}
        </span>
        <span className="text-link ml-auto font-bold">Read the rest »</span>
      </p>
    </Link>
  );
}

function PostCard({
  post,
  color,
  isRead,
}: {
  post: PostSummary;
  color: string;
  isRead: boolean;
}) {
  const plain = usePlainExcerpt(post.excerpt);

  return (
    <Link
      to={`/viewpost/${post.id}`}
      viewTransition
      className="post-card"
      style={tone(color)}
    >
      <p className="text-ink-faint flex flex-wrap items-center gap-2.5 font-mono text-xs">
        <span className="post-tag">POST {postNumber(post.id)}</span>
        <span>{shortDay(post.createdAt)}</span>
      </p>
      <h3 className="font-display mt-2.5 text-[22px] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance [font-stretch:84%]">
        {post.title}
      </h3>
      {plain && (
        <p className="font-read text-ink-soft mt-2 line-clamp-2 text-[15px] leading-normal">
          {plain}
        </p>
      )}
      <p className="text-ink-faint mt-auto flex items-center gap-3 pt-3.5 font-mono text-xs">
        {post.readMinutes && <span>{post.readMinutes} min</span>}
        <span>{post.viewCount.toLocaleString()} reads</span>
        {isRead && <span className="stamp">READ ✓</span>}
      </p>
    </Link>
  );
}
