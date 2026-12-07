import { useEffect, useMemo } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { usePostPages, useSiteStats } from "../hooks/usePosts";
import { getReadPosts } from "../utils/postUtils";
import { MySpinner } from "./MySpinner";
import { PostStream } from "./PostStream";
import SubNewsLetter from "./NewsLetter";
import { Panel } from "./Panel";
import { HirePanel, HoroscopePanel } from "./SidePanels";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

export function AllPostContainer() {
  const { posts, loading, error, hasMore, loadMore, loadingMore } =
    usePostPages();
  const { stats } = useSiteStats();
  const readPosts = useMemo(() => getReadPosts(), []);
  const { hash, key } = useLocation();
  const ready = Boolean(posts);

  // "/#archive" (the breadcrumb on a post): scroll there once the posts are in.
  // with only a few posts there is no archive yet, so fall back to the latest ones
  useEffect(() => {
    if (!ready || hash !== "#archive") return;
    const id = requestAnimationFrame(() =>
      (
        document.getElementById("archive") ?? document.getElementById("latest")
      )?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
    return () => cancelAnimationFrame(id);
  }, [ready, hash, key]);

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

  const latest = posts.slice(0, 3);
  const archive = posts.slice(3);
  const totalPosts = stats?.totals.posts ?? posts.length;

  return (
    <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
      <div className="flex min-w-0 flex-col gap-2.5">
        <section className="panel grid gap-5 px-4.5 pt-4.5 pb-4 sm:grid-cols-[120px_1fr] sm:items-start">
          <img
            src={AuthorIcon}
            alt="Shriyash"
            className="me-photo size-[120px]"
          />
          <div>
            <h1 className="hero-h1">
              Hi, I'm Shriyash. I'm still compiling, and I{" "}
              <em>write it down as&nbsp;I&nbsp;go.</em>
            </h1>
            <p className="text-ink-soft mt-2.5 max-w-[56ch] text-sm">
              CS student in the Bay Area. Mostly backend and emulation hacks,
              sometimes motorcycles and manga. Posts go up whenever the code
              compiles.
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
          </div>
        </section>

        {posts.length === 0 ? (
          <Panel title="Latest posts">
            <p className="p-4 text-sm">
              No posts yet. The webmaster is still typing. Sign up for Get Mail!
              and you'll hear the moment one drops.
            </p>
          </Panel>
        ) : (
          <PostStream
            id="latest"
            title="Latest posts"
            aside={`${totalPosts} ${totalPosts === 1 ? "post" : "posts"} so far`}
            posts={latest}
            variant="latest"
            readPosts={readPosts}
          />
        )}

        {archive.length > 0 && (
          <PostStream
            id="archive"
            title="The Archive"
            aside="older posts, newest first"
            posts={archive}
            variant="archive"
            readPosts={readPosts}
          >
            {hasMore && (
              <div className="border-rule border-t p-2.5 text-center">
                <button
                  className="text-link text-sm underline underline-offset-[3px] hover:decoration-2 disabled:cursor-wait disabled:opacity-60"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading..." : "Load more posts »"}
                </button>
              </div>
            )}
          </PostStream>
        )}
      </div>

      <aside aria-label="Sidebar" className="flex flex-col gap-2.5">
        <HirePanel on="home" />
        <HoroscopePanel />
        <SubNewsLetter className="order-first md:order-none" />
      </aside>
    </div>
  );
}
