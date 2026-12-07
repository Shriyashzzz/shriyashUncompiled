import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { Link } from "react-router";
import type { Dispatch, RefObject, SetStateAction } from "react";
import { RootState } from "../store/store";
import { isNotAuth } from "../store/authSlice";
import { Comment } from "./ViewComment";
import { isValidEmail, loadGuest, saveGuest, type Guest } from "../utils/guest";

interface PropData {
  postId: number;
  setComments: Dispatch<SetStateAction<Comment[]>>;
  commentBoxRef: RefObject<HTMLTextAreaElement | null>;
  onCommentAdded: () => void;
}

const MAX = 300;

// first error message from the server's validator, if it sent one
const serverMessage = (data: unknown) => {
  const d = data as { errors?: { msg?: string }[]; message?: string } | null;
  return d?.errors?.[0]?.msg ?? d?.message;
};

export function AddComment({
  postId,
  setComments,
  commentBoxRef,
  onCommentAdded,
}: PropData) {
  const auth = useSelector((state: RootState) => state.auth.value);
  const dispatch = useDispatch();
  const [textValue, setTextValue] = useState("");
  const [guest, setGuest] = useState<Guest>(loadGuest);
  const [company, setCompany] = useState(""); // honeypot, stays empty for people
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // the form stays one small box until someone starts a comment
  const [open, setOpen] = useState(false);
  // a returning guest sees "Commenting as Ana (change)" instead of the fields
  const [editingGuest, setEditingGuest] = useState(
    () => !isValidEmail(loadGuest().email),
  );

  const isGuest = !auth.isAuthenticated;
  const guestReady = guest.name.trim() !== "" && isValidEmail(guest.email);
  const expanded = open || textValue !== "";
  const canSubmit =
    textValue.trim().length > 1 && !submitting && (!isGuest || guestReady);

  const setField =
    (key: keyof Guest) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setGuest((g) => ({ ...g, [key]: e.currentTarget.value }));

  const handleOnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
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
        body: JSON.stringify({
          commentContent: textValue,
          ...(isGuest && {
            guestName: guest.name.trim(),
            guestEmail: guest.email.trim(),
            guestWebsite: guest.website.trim(),
            company,
          }),
        }),
      });
      const data = await response.json().catch(() => null);
      // login expired: the server cleared it, so switch to the guest form
      if (response.status === 401) dispatch(isNotAuth());
      if (!response.ok) {
        setError(
          serverMessage(data) ??
            "Your comment didn't save. Try again in a moment.",
        );
        return;
      }
      if (isGuest) {
        saveGuest(guest);
        setEditingGuest(false);
      }
      setTextValue("");
      setOpen(false);
      setComments(data.comments);
      onCommentAdded();
    } catch {
      setError("Your comment didn't save. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="p-2.5" onSubmit={handleOnSubmit}>
      <label htmlFor="comment-box" className="field-label">
        Your comment
      </label>
      <textarea
        id="comment-box"
        ref={commentBoxRef}
        value={textValue}
        maxLength={MAX}
        onChange={(e) => setTextValue(e.currentTarget.value)}
        onFocus={() => setOpen(true)}
        placeholder="Leave a comment. Be nicer than a YouTube comment section."
        className={`field-input ${expanded ? "min-h-[90px] resize-y" : "h-[58px] resize-none overflow-hidden sm:h-[38px]"}`}
      />
      {isGuest && expanded && editingGuest && (
        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
          <label className="block">
            <span className="field-label">
              Name <span aria-hidden="true">*</span>
            </span>
            <input
              className="field-input"
              value={guest.name}
              onChange={setField("name")}
              maxLength={40}
              autoComplete="name"
              required
            />
          </label>
          <label className="block">
            <span className="field-label">
              Email <span aria-hidden="true">*</span>{" "}
              <span className="font-normal">(never shown)</span>
            </span>
            <input
              className="field-input"
              type="email"
              value={guest.email}
              onChange={setField("email")}
              maxLength={254}
              autoComplete="email"
              required
            />
          </label>
          <label className="block">
            <span className="field-label">Website</span>
            <input
              className="field-input"
              type="text"
              inputMode="url"
              value={guest.website}
              onChange={setField("website")}
              maxLength={200}
              autoComplete="url"
              placeholder="yoursite.com"
            />
          </label>
          {/* bots fill every field; people never see this one */}
          <input
            type="text"
            name="company"
            value={company}
            onChange={(e) => setCompany(e.currentTarget.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
        </div>
      )}

      {expanded && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <button type="submit" className="btn" disabled={!canSubmit}>
            {submitting ? "Posting..." : "Post comment"}
          </button>
          {auth.isAuthenticated && auth.user ? (
            <span className="field-hint">
              Signed in as <b>{auth.user.username}</b>
            </span>
          ) : !editingGuest ? (
            <span className="field-hint">
              Commenting as <b>{guest.name}</b> (
              <button
                type="button"
                onClick={() => setEditingGuest(true)}
                className="text-link underline underline-offset-[3px]"
              >
                change
              </button>
              )
            </span>
          ) : (
            <span className="field-hint">
              Posting as a guest, or{" "}
              <Link to="/login" viewTransition>
                log in
              </Link>
            </span>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="text-down mt-2 text-xs">
          {error}
        </p>
      )}
    </form>
  );
}
