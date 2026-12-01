import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router";
import {
  ExternalLinkIcon,
  MagnifyingGlassIcon,
  TrashIcon,
} from "@radix-ui/react-icons";
import { ConfirmDialog } from "../components/ConfirmDialog";
import useFetch from "../hooks/useFetch";
import { Panel } from "../components/Panel";
import { Loading } from "../components/Loading";
import { PostItemButton } from "../components/PostItemButtons";
import { BLOG_URL, shortDate } from "../util/blog";

type Filter = "all" | "published" | "drafts";

export function Posts() {
  const { data, loading, error } = useFetch<{ posts: Array<Post> }>(
    "/api/admin/posts",
    {
      credentials: "include",
    },
  );
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  // keeps counts and filters correct after a publish switch, without refetching
  const [publishedOverride, setPublishedOverride] = useState<
    Record<string, boolean>
  >({});
  const [deleted, setDeleted] = useState<Set<string>>(new Set());
  const [rowError, setRowError] = useState("");

  const deletePost = async (post: Post) => {
    setRowError("");
    try {
      const response = await fetch(`/api/admin/posts/delete/${post.id}`, {
        credentials: "include",
        method: "DELETE",
      });
      if (!response.ok) throw new Error(String(response.status));
      setDeleted((s) => new Set(s).add(String(post.id)));
    } catch {
      setRowError(`Couldn't delete "${post.title}". It's still there.`);
    }
  };

  const posts = useMemo(
    () =>
      (data?.posts ?? [])
        .filter((p) => !deleted.has(String(p.id)))
        .map((p) => ({
          ...p,
          published: publishedOverride[p.id] ?? p.published,
        })),
    [data, publishedOverride, deleted],
  );

  if (error) {
    return (
      <Navigate
        to="/error"
        state={{
          title: "Couldn't load your posts",
          message: "The server didn't answer. Try refreshing.",
        }}
        replace
      />
    );
  }
  if (loading) return <Loading label="Fetching your posts..." />;

  const counts = {
    all: posts.length,
    published: posts.filter((p) => p.published).length,
    drafts: posts.filter((p) => !p.published).length,
  };
  const q = query.trim().toLowerCase();
  const visible = posts.filter(
    (p) =>
      (filter === "all" ||
        (filter === "published" ? p.published : !p.published)) &&
      (!q || p.title.toLowerCase().includes(q)),
  );
  const totals = posts.reduce(
    (acc, p) => ({
      views: acc.views + p.viewCount,
      loves: acc.loves + p._count.loves,
      comments: acc.comments + (p.comments?.length ?? 0),
    }),
    { views: 0, loves: 0, comments: 0 },
  );

  return (
    <div className="flex flex-col gap-2.5">
      <div className="grid gap-2.5 sm:grid-cols-4">
        {[
          ["Posts", `${counts.published} live · ${counts.drafts} drafts`],
          ["Total reads", totals.views.toLocaleString()],
          ["Loves", totals.loves.toLocaleString()],
          ["Comments", totals.comments.toLocaleString()],
        ].map(([label, value]) => (
          <div key={label} className="panel px-3 py-2.5">
            <p className="field-label">{label}</p>
            <p className="font-mono text-lg font-bold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <Panel title="Posts" aside="newest first">
        <div className="border-rule flex flex-wrap items-center justify-between gap-2 border-b p-2.5">
          <div role="group" aria-label="Filter posts" className="flex">
            {(["all", "published", "drafts"] as Filter[]).map((f) => (
              <button
                key={f}
                className="tab -ml-px first:ml-0"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === "all"
                  ? "All"
                  : f === "published"
                    ? "Published"
                    : "Drafts"}{" "}
                ({counts[f]})
              </button>
            ))}
          </div>
          <label className="relative flex w-full items-center sm:w-64">
            <span className="sr-only">Search post titles</span>
            <MagnifyingGlassIcon
              aria-hidden="true"
              className="text-ink-soft absolute left-2"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title..."
              className="field-input pl-7"
            />
          </label>
        </div>

        {rowError && (
          <p
            role="alert"
            className="border-rule text-down border-b px-3 py-2 text-[13px]"
          >
            {rowError}
          </p>
        )}
        {posts.length === 0 ? (
          <p className="text-ink-soft p-6 text-center text-[13px]">
            No posts yet. The blog is suspiciously quiet.{" "}
            <Link to="/new/post" viewTransition>
              Write the first one
            </Link>
            .
          </p>
        ) : visible.length === 0 ? (
          <p className="text-ink-soft p-6 text-center text-[13px]">
            Nothing matches that filter.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table min-w-[760px]">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="num">Reads</th>
                  <th className="num">Loves</th>
                  <th className="num">Comments</th>
                  <th>Published</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((post) => (
                  <tr key={post.id}>
                    <td className="max-w-[340px]">
                      <Link
                        to={`/edit/${post.id}`}
                        viewTransition
                        className="font-mono text-[13px] font-bold"
                      >
                        {post.title || "(untitled)"}
                      </Link>
                    </td>
                    <td>
                      {post.published ? (
                        <span className="stamp stamp-mint">LIVE</span>
                      ) : (
                        <span className="stamp">DRAFT</span>
                      )}
                    </td>
                    <td className="text-ink-soft font-mono text-xs whitespace-nowrap">
                      {shortDate(post.createdAt)}
                    </td>
                    <td className="num">{post.viewCount.toLocaleString()}</td>
                    <td className="num">{post._count.loves}</td>
                    <td className="num">{post.comments?.length ?? 0}</td>
                    <td>
                      <PostItemButton
                        post={post}
                        onChange={(published) =>
                          setPublishedOverride((m) => ({
                            ...m,
                            [post.id]: published,
                          }))
                        }
                      />
                    </td>
                    <td className="whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/edit/${post.id}`}
                          viewTransition
                          className="btn !px-2 !py-1"
                        >
                          Edit
                        </Link>
                        {post.published && (
                          <a
                            href={`${BLOG_URL}/viewpost/${post.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost !px-2 !py-1"
                            aria-label={`View "${post.title}" on the blog`}
                          >
                            <ExternalLinkIcon aria-hidden="true" />
                          </a>
                        )}
                        <ConfirmDialog
                          trigger={
                            <button
                              className="btn btn-ghost !px-2 !py-1"
                              aria-label={`Delete "${post.title}"`}
                            >
                              <TrashIcon aria-hidden="true" />
                            </button>
                          }
                          title={
                            post.published
                              ? "Delete this post?"
                              : "Delete this draft?"
                          }
                          description={
                            <>
                              "{post.title}" and all of its comments and loves
                              will be deleted. There's no backup, so this can't
                              be undone.
                            </>
                          }
                          confirmLabel="Delete for good"
                          danger
                          onConfirm={() => deletePost(post)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
