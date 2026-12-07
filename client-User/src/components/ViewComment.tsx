import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useSelector } from "react-redux";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { TrashIcon } from "@radix-ui/react-icons";
import type { Author } from "../Pages/ViewPost";
import { RootState } from "../store/store";
import { initialExtract } from "../utils/initialExtractor";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

export interface Comment {
  author: Author | null; // null for guest comments
  guestName?: string | null;
  guestWebsite?: string | null;
  content: string;
  id: number;
  postedAt: string;
  postId: number;
}

interface CommentProp {
  comments: Comment[];
  setComments: Dispatch<SetStateAction<Comment[]>>;
  viewCommentRef: React.RefObject<HTMLElement | null>;
}

type DeleteResponse = { message: string; comments: Comment[] };

const AVATAR_COLORS = ["#0754d0", "#5b3f8c", "#0a7a28", "#b3501e"];

// stable color for a guest, from their name
const colorFor = (cmt: Comment) => {
  if (cmt.author) return AVATAR_COLORS[cmt.author.id % AVATAR_COLORS.length];
  const name = cmt.guestName ?? "";
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

// only http(s) links, anything else shows as plain text
const safeUrl = (url?: string | null) =>
  url && /^https?:\/\//i.test(url) ? url : null;

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export function ViewComments({
  comments,
  setComments,
  viewCommentRef,
}: CommentProp) {
  const authState = useSelector((state: RootState) => state.auth.value);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");

  if (comments.length === 0) {
    return (
      <p className="border-rule text-ink-soft border-t px-3 py-4 text-center text-[13px]">
        No comments yet. Be the first!
      </p>
    );
  }

  const onDeleteComment = async (commentId: number, postId: number) => {
    if (!authState.isAuthenticated) return;
    setDeleting(commentId);
    setDeleteError("");
    try {
      const response = await fetch(`/api/comment/${postId}/${commentId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        setDeleteError("Couldn't delete that comment. Try again.");
        return;
      }
      const data: DeleteResponse = await response.json();
      setComments(data.comments);
    } catch {
      setDeleteError("Couldn't reach the server. Try again.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      {deleteError && (
        <p
          role="alert"
          className="text-down border-rule border-t px-3 py-2 text-[13px]"
        >
          {deleteError}
        </p>
      )}
      <ol>
        {comments.map((cmt, indx) => {
          const isAuthor = cmt.author?.role === "Admin";
          const name = cmt.author?.username ?? cmt.guestName ?? "Guest";
          const website = cmt.author ? null : safeUrl(cmt.guestWebsite);
          const canDelete =
            authState.user &&
            ((cmt.author && cmt.author.id === authState.user.id) ||
              authState.user.role === "Admin");
          return (
            <li
              key={cmt.id}
              ref={
                indx === 0
                  ? (viewCommentRef as React.RefObject<HTMLLIElement>)
                  : undefined
              }
              className="border-rule grid grid-cols-[34px_minmax(0,1fr)] gap-2.5 border-t px-3 py-2.5"
            >
              {isAuthor ? (
                <img
                  src={AuthorIcon}
                  alt=""
                  className="size-[34px] object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-[34px] place-items-center font-mono text-[13px] font-extrabold text-white"
                  style={{ background: colorFor(cmt) }}
                >
                  {initialExtract(name).slice(0, 2)}
                </span>
              )}
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-mono text-xs font-bold">
                    {isAuthor ? (
                      "Shriyash"
                    ) : website ? (
                      <a
                        href={website}
                        target="_blank"
                        rel="noopener noreferrer nofollow ugc"
                      >
                        {name}
                      </a>
                    ) : (
                      name
                    )}
                    {!cmt.author && (
                      <span className="text-ink-soft ml-1.5 font-normal">
                        (guest)
                      </span>
                    )}
                    {isAuthor && <span className="stamp ml-2">WEBMASTER</span>}
                    <span className="text-ink-soft ml-2 font-normal">
                      {fmt(cmt.postedAt)}
                    </span>
                  </p>
                  {canDelete && (
                    <button
                      onClick={() => onDeleteComment(cmt.id, cmt.postId)}
                      disabled={deleting === cmt.id}
                      aria-label="Delete this comment"
                      className="btn btn-ghost !px-1.5 !py-1"
                    >
                      <TrashIcon />
                    </button>
                  )}
                </div>
                <div className="[&_a]:text-link mt-1 text-[13px] break-words [&_p+p]:mt-2">
                  {/* guests get text only: no links or images, so spam has nowhere to go */}
                  <Markdown
                    remarkPlugins={[remarkGfm]}
                    disallowedElements={cmt.author ? undefined : ["a", "img"]}
                    unwrapDisallowed
                  >
                    {cmt.content}
                  </Markdown>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
