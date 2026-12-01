import { useSelector } from "react-redux";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { RootState } from "../store/store";
import { Comment } from "./ViewComment";
import { invalidateStats } from "../hooks/usePosts";

interface PropData {
  postId: number;
  setComments: Dispatch<SetStateAction<Comment[]>>;
  commentBoxRef: RefObject<HTMLTextAreaElement | null>;
  onCommentAdded: () => void;
}

const MAX = 300;

export function AddComment({
  postId,
  setComments,
  commentBoxRef,
  onCommentAdded,
}: PropData) {
  const auth = useSelector((state: RootState) => state.auth.value);
  const [textValue, setTextValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleOnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.isAuthenticated) {
      navigate("/login", { viewTransition: true });
      return;
    }
    if (textValue.trim().length <= 1 || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch(`/api/comment/newComment/${postId}`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ commentContent: textValue }),
      });
      if (!response.ok) {
        setError("Your entry didn't save. Try again in a moment.");
        return;
      }
      const data = await response.json();
      setTextValue("");
      setComments(data.comments);
      invalidateStats();
      onCommentAdded();
    } catch {
      setError("Your entry didn't save. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="p-2.5" onSubmit={handleOnSubmit}>
      <label htmlFor="guestbook-entry" className="field-label">
        Your entry
      </label>
      <textarea
        id="guestbook-entry"
        ref={commentBoxRef}
        value={textValue}
        maxLength={MAX}
        onChange={(e) => setTextValue(e.currentTarget.value)}
        readOnly={!auth.isAuthenticated}
        onClick={() =>
          !auth.isAuthenticated && navigate("/login", { viewTransition: true })
        }
        placeholder={
          auth.isAuthenticated
            ? "Leave a comment. Be nicer than a YouTube comment section."
            : "Log in to sign the guestbook."
        }
        className="field-input min-h-[90px] resize-y"
      />
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <button
          type="submit"
          className="btn"
          disabled={submitting || textValue.trim().length <= 1}
        >
          {submitting ? "Signing..." : "Sign guestbook"}
        </button>
        {auth.isAuthenticated && auth.user ? (
          <span className="field-hint">
            Signed in as <b>{auth.user.username}</b> · {textValue.length}/{MAX}
          </span>
        ) : (
          <span className="field-hint">
            <Link to="/login" viewTransition>
              Log in
            </Link>{" "}
            or{" "}
            <Link to="/signup" viewTransition>
              sign up
            </Link>{" "}
            to leave an entry.
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="text-down mt-2 text-xs">
          {error}
        </p>
      )}
    </form>
  );
}
