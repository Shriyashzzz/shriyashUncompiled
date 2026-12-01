import { HeartIcon, HeartFilledIcon } from "@radix-ui/react-icons";
import { useSelector } from "react-redux";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { RootState } from "../store/store";
import { invalidateStats } from "../hooks/usePosts";

interface LovePostParams {
  postId: number;
  loveCount: number | null;
  setPostLoveNum: Dispatch<SetStateAction<number | null>>;
}

export function LovePost({
  postId,
  loveCount,
  setPostLoveNum,
}: LovePostParams) {
  const auth = useSelector(
    (state: RootState) => state.auth.value.isAuthenticated,
  );
  const navigate = useNavigate();
  const [lovesPost, setLovesPost] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!auth) {
      setLovesPost(false);
      return;
    }
    let alive = true;
    fetch(`/api/post/checklove/${postId}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => alive && data && setLovesPost(Boolean(data.isLoved)))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [auth, postId]);

  const loveCurrentPost = async () => {
    if (!auth) {
      navigate("/login", { viewTransition: true });
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/post/${postId}/love`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      setPostLoveNum((n) =>
        data.isLoved ? (n ?? 0) + 1 : Math.max(0, (n ?? 1) - 1),
      );
      setLovesPost(Boolean(data.isLoved));
      invalidateStats();
    } catch {
      navigate("/errorpage", {
        state: {
          title: "That love didn't go through.",
          message: "The server tripped over something.",
        },
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={loveCurrentPost}
      aria-pressed={lovesPost}
      disabled={busy}
      className={`btn w-full justify-start ${lovesPost ? "!border-stamp !bg-stamp" : ""}`}
    >
      {lovesPost ? <HeartFilledIcon /> : <HeartIcon />}
      {lovesPost ? "Loved" : "Love this post"}
      {loveCount !== null && ` · ${loveCount}`}
    </button>
  );
}
