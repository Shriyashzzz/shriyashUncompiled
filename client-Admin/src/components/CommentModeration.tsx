import { useState } from "react";
import { TrashIcon } from "@radix-ui/react-icons";
import { Panel } from "./Panel";
import { ConfirmDialog } from "./ConfirmDialog";
import { shortDate } from "../util/blog";

export interface AdminComment {
  id: number;
  content: string;
  postedAt: string;
  author?: { id: number; username: string; email?: string } | null;
  guestName?: string | null;
  guestEmail?: string | null;
  guestWebsite?: string | null;
}

// comments on one post, with delete buttons
export function CommentModeration({ initial }: { initial: AdminComment[] }) {
  const [comments, setComments] = useState(() =>
    [...initial].sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt)),
  );
  const [error, setError] = useState("");

  const remove = async (id: number) => {
    setError("");
    try {
      const response = await fetch(`/api/admin/comment/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error(String(response.status));
      setComments((c) => c.filter((x) => x.id !== id));
    } catch {
      setError("Couldn't delete that comment. It's still there.");
    }
  };

  return (
    <Panel
      title="Comment moderation"
      aside={`${comments.length} ${comments.length === 1 ? "comment" : "comments"}`}
    >
      {error && (
        <p
          role="alert"
          className="border-rule text-down border-b px-3 py-2 text-[13px]"
        >
          {error}
        </p>
      )}
      {comments.length === 0 ? (
        <p className="text-ink-soft p-4 text-center text-[13px]">
          No comments on this post yet. Peaceful.
        </p>
      ) : (
        <ol>
          {comments.map((c) => {
            const name = c.author?.username ?? c.guestName ?? "unknown";
            const email = c.author?.email ?? c.guestEmail;
            return (
              <li
                key={c.id}
                className="border-rule flex items-start justify-between gap-3 border-t px-3 py-2.5 first:border-t-0"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold">
                    {name}
                    {!c.author && (
                      <span className="stamp ml-2 align-[1px]">GUEST</span>
                    )}
                    <span className="text-ink-soft ml-2 font-normal">
                      {shortDate(c.postedAt)}
                    </span>
                    {email && (
                      <span className="text-ink-soft ml-2 font-normal">
                        {email}
                      </span>
                    )}
                    {c.guestWebsite && (
                      <a
                        href={c.guestWebsite}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="ml-2 font-normal"
                      >
                        {c.guestWebsite.replace(/^https?:\/\//, "")}
                      </a>
                    )}
                  </p>
                  <p className="mt-1 text-[13px] break-words whitespace-pre-wrap">
                    {c.content}
                  </p>
                </div>
                <ConfirmDialog
                  trigger={
                    <button
                      className="btn btn-ghost !px-2 !py-1"
                      aria-label={`Delete comment by ${name}`}
                    >
                      <TrashIcon aria-hidden="true" />
                    </button>
                  }
                  title="Delete this comment?"
                  description="It disappears from the blog for everyone. This can't be undone."
                  confirmLabel="Delete comment"
                  danger
                  onConfirm={() => remove(c.id)}
                />
              </li>
            );
          })}
        </ol>
      )}
    </Panel>
  );
}
