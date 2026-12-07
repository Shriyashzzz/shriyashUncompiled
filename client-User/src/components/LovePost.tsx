import { HeartIcon, HeartFilledIcon } from "@radix-ui/react-icons";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { RootState } from "../store/store";
import { isNotAuth } from "../store/authSlice";
import { guestKey, guestLoved, setGuestLoved } from "../utils/guest";

export interface Love {
  loved: boolean;
  busy: boolean;
  error: string;
  toggle: () => void;
}

// love state for one post, shared by every love button on the page.
// signed-in readers love as themselves, everyone else with an anonymous
// id kept in their browser
export function useLove(
  postId: number | undefined,
  setPostLoveNum: Dispatch<SetStateAction<number | null>>,
): Love {
  const auth = useSelector(
    (state: RootState) => state.auth.value.isAuthenticated,
  );
  const dispatch = useDispatch();
  const [loved, setLoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (postId === undefined) return;
    if (!auth) {
      setLoved(guestLoved(postId));
      return;
    }
    let alive = true;
    fetch(`/api/post/checklove/${postId}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => alive && data && setLoved(Boolean(data.isLoved)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [auth, postId]);

  const toggle = async () => {
    if (busy || postId === undefined) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/post/${postId}/love`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(auth ? {} : { guestKey: guestKey() }),
      });
      // login expired: the server cleared it, so the next click loves as a guest
      if (response.status === 401) {
        dispatch(isNotAuth());
        setError("Your login expired. Tap again to love as a guest.");
        return;
      }
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      const nowLoved = Boolean(data.isLoved);
      setPostLoveNum((n) =>
        nowLoved ? (n ?? 0) + 1 : Math.max(0, (n ?? 1) - 1),
      );
      setLoved(nowLoved);
      if (!auth) setGuestLoved(postId, nowLoved);
    } catch {
      setError("That love didn't go through. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return { loved, busy, error, toggle };
}

export function LoveButton({
  love,
  count,
  className = "",
}: {
  love: Love;
  count: number | null;
  className?: string;
}) {
  return (
    <div className={className}>
      <button
        onClick={love.toggle}
        aria-pressed={love.loved}
        disabled={love.busy}
        className={`btn w-full justify-start whitespace-nowrap ${love.loved ? "!border-stamp !bg-stamp" : ""}`}
      >
        {love.loved ? <HeartFilledIcon /> : <HeartIcon />}
        {love.loved ? (
          "Loved"
        ) : (
          <>
            <span className="sm:hidden">Love</span>
            <span className="max-sm:hidden">Love this post</span>
          </>
        )}
        {count !== null && ` · ${count}`}
      </button>
      {love.error && (
        <p role="alert" className="text-down mt-1 text-xs">
          {love.error}
        </p>
      )}
    </div>
  );
}
