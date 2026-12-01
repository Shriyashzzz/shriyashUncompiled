import { useMemo } from "react";
import { Link, Navigate } from "react-router";
import { HeartFilledIcon } from "@radix-ui/react-icons";
import {
  usePostPages,
  useSiteStats,
  type PostSummary,
  type StatsPost,
} from "../hooks/usePosts";
import { getReadPosts } from "../utils/postUtils";
import { MySpinner } from "./MySpinner";
import { PreviewPost } from "./PreviewPost";
import SubNewsLetter from "./NewsLetter";
import { Panel } from "./Panel";
import { HirePanel, HoroscopePanel, SiteStatsPanel } from "./SidePanels";

export type Post = PostSummary;

const NEW_FOR_DAYS = 30;

function TopList({
  title,
  posts,
  value,
}: {
  title: string;
  posts: StatsPost[];
  value: (p: StatsPost) => React.ReactNode;
}) {
  return (
    <Panel title={title}>
      <ol className="dotted-list">
        {posts.map((p) => (
          <li key={p.id}>
            <Link to={`/viewpost/${p.id}`} viewTransition className="text-xs">
              {p.title}
            </Link>
            <em className="meta not-italic">{value(p)}</em>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function AllPostContainer() {
  const { posts, loading, error, hasMore, loadMore, loadingMore } =
    usePostPages();
  const { stats } = useSiteStats();
  const readPosts = useMemo(() => getReadPosts(), []);

  if (error) {
    return (
      <Navigate
        to="/errorpage"
        state={{
          title: "Couldn't fetch the posts.",
          message: "The server tripped over something.",
          status: 500,
        }}
        replace
      />
    );
  }
  if (loading || !posts) return <MySpinner />;

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const latest = posts.slice(0, 2);
  const archive = posts.slice(2);
  const isNew = (p: PostSummary) =>
    p.id === posts[0]?.id &&
    Date.now() - new Date(p.createdAt).getTime() < NEW_FOR_DAYS * 86_400_000;
  const totalPosts = stats?.totals.posts ?? posts.length;
  const mostRead = stats?.mostRead ?? [];
  const mostLoved = stats?.mostLoved ?? [];
  const hasLoves = mostLoved.some((p) => p._count.loves > 0);

  return (
    <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
      <div className="flex min-w-0 flex-col gap-2.5">
        <section className="panel px-4.5 pt-4.5 pb-4">
          <h1 className="font-display text-[36px] leading-[0.98] font-extrabold tracking-[-0.03em] text-balance [font-stretch:82%] sm:text-[46px]">
            Learn from one builder, still compiling.
          </h1>
          <p className="text-ink-soft mt-2.5 max-w-[56ch] text-sm">
            I'm Shriyash, a full-stack developer and CS student. I write about
            backend, emulation hacks and whatever else I'm tinkering with. New
            posts go up whenever the code compiles, which explains the schedule.
          </p>
          <div className="mt-3.5 flex flex-wrap gap-2">
            {posts[0] && (
              <Link
                className="btn"
                to={`/viewpost/${posts[0].id}`}
                viewTransition
              >
                Read the latest post
              </Link>
            )}
            <Link className="btn btn-ghost" to="/about" viewTransition>
              Who is this guy?
            </Link>
          </div>
        </section>

        {posts.length === 0 ? (
          <Panel title="Today on Uncompiled!">
            <p className="p-4 text-sm">
              No posts yet. The webmaster is still typing. Sign up for Get Mail!
              and you'll hear the moment one drops.
            </p>
          </Panel>
        ) : (
          <Panel title="Today on Uncompiled!" aside={today}>
            {latest.map((p) => (
              <PreviewPost
                key={p.id}
                post={p}
                isNew={isNew(p)}
                isRead={readPosts.has(p.id)}
              />
            ))}
          </Panel>
        )}

        {archive.length > 0 && (
          <Panel
            title={`The Archive (all ${totalPosts} posts)`}
            aside="newest first"
          >
            {archive.map((p) => (
              <PreviewPost key={p.id} post={p} isRead={readPosts.has(p.id)} />
            ))}
            {hasMore && (
              <div className="border-rule border-t p-2.5 text-center">
                <button
                  className="text-link underline underline-offset-[3px] hover:decoration-2 disabled:cursor-wait disabled:opacity-60"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading..." : "Load more posts »"}
                </button>
              </div>
            )}
          </Panel>
        )}

        {mostRead.length > 0 && totalPosts > 3 && (
          <div className={`grid gap-2.5 ${hasLoves ? "sm:grid-cols-2" : ""}`}>
            <TopList
              title="Most Read"
              posts={mostRead}
              value={(p) => p.viewCount.toLocaleString()}
            />
            {hasLoves && (
              <TopList
                title="Most Loved"
                posts={mostLoved}
                value={(p) => (
                  <>
                    {p._count.loves}{" "}
                    <HeartFilledIcon
                      aria-label="loves"
                      className="inline align-[-2px]"
                    />
                  </>
                )}
              />
            )}
          </div>
        )}
      </div>

      <aside aria-label="Sidebar" className="flex flex-col gap-2.5">
        <HirePanel on="home" />
        {stats && <SiteStatsPanel totals={stats.totals} />}
        <HoroscopePanel />
        <SubNewsLetter />
      </aside>
    </div>
  );
}
