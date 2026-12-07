import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import useFetch from "../hooks/useFetch";
import { useSiteStats } from "../hooks/usePosts";
import { MySpinner } from "../components/MySpinner";
import { Comment, ViewComments } from "../components/ViewComment";
import { AddComment } from "../components/AddComment";
import {
  CopyLinkButton,
  PostInteractToolBox,
} from "../components/PostInteractToolBox";
import { LoveButton, useLove } from "../components/LovePost";
import SubNewsLetter from "../components/NewsLetter";
import { Panel } from "../components/Panel";
import { HirePanel } from "../components/SidePanels";
import { ArrowDownIcon } from "@radix-ui/react-icons";
import { iso8061DateParser } from "../utils/ISO8061DateParser";
import { markPostRead, postNumber, readingMinutes } from "../utils/postUtils";
import AuthorIcon from "../assets/icons/authorIcon.jpg";

export interface Author {
  id: number;
  username: string;
  role: "Admin" | "User";
}

export interface Post {
  authorId: number;
  author: Author;
  content: string;
  createdAt: string;
  id: number;
  title: string;
  viewCount: number;
  _count: { loves: number };
  comments: Comment[];
}

interface PostResponse {
  post: Post;
}

function UpNext({ currentId }: { currentId: number }) {
  const { stats } = useSiteStats();
  const others = (stats?.latest ?? [])
    .filter((p) => p.id !== currentId)
    .slice(0, 3);
  if (others.length === 0) return null;
  return (
    <Panel title="Up next">
      <ol className="dotted-list">
        {others.map((p) => (
          <li key={p.id}>
            <Link to={`/viewpost/${p.id}`} viewTransition className="text-xs">
              {p.title}
            </Link>
            <em className="meta not-italic">{postNumber(p.id)}</em>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function ViewPost() {
  const commentBoxRef = useRef<HTMLTextAreaElement | null>(null);
  const viewCommentRef: React.RefObject<HTMLElement | null> = useRef(null);
  const { postid } = useParams();
  const { data, loading, error } = useFetch<PostResponse>(
    `/api/post/${postid}`,
    {
      method: "GET",
      credentials: "include",
    },
  );
  const [commentAddedTrigger, setCommentAddedTrigger] = useState(0);
  const [postLoveNum, setPostLoveNum] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const post = data?.post;
  const love = useLove(post?.id, setPostLoveNum);

  useEffect(() => {
    if (post) {
      setComments(post.comments);
      setPostLoveNum(post._count.loves);
      markPostRead(post.id);
      document.title = `${post.title} · Shriyash Uncompiled`;
    }
    return () => {
      document.title = "Shriyash Uncompiled";
    };
  }, [post]);

  useEffect(() => {
    if (commentAddedTrigger > 0) {
      viewCommentRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [commentAddedTrigger]);

  if (error) {
    return (
      <Navigate
        to="/errorpage"
        state={{
          title: "Couldn't fetch that post.",
          message: "It might not exist, or the server tripped over something.",
        }}
        replace
      />
    );
  }
  if (loading || !post) return <MySpinner />;

  const minutes = readingMinutes(post.content);
  const cups = Math.max(1, Math.round(minutes / 5));
  const focusComment = () => {
    commentBoxRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    commentBoxRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="text-ink-soft px-0.5 pb-2 text-xs"
      >
        <Link to="/" viewTransition>
          Shriyash Uncompiled
        </Link>{" "}
        ›{" "}
        <Link to="/#archive" viewTransition>
          The Archive
        </Link>{" "}
        › Post {postNumber(post.id)}
      </nav>

      <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel
            as="article"
            title={`Post ${postNumber(post.id)}`}
            aside={
              <>
                {minutes} min read
                <span className="max-sm:hidden">
                  {" "}
                  · about {cups} cup{cups > 1 ? "s" : ""} of coffee
                </span>
              </>
            }
          >
            <div className="px-4 pt-5 pb-6 sm:px-8.5 sm:pt-6.5 sm:pb-7.5">
              <h1 className="font-display mb-2.5 max-w-[24ch] text-[30px] leading-[1.04] font-extrabold tracking-[-0.025em] text-balance [font-stretch:85%] sm:text-[40px]">
                {post.title}
              </h1>
              <div className="meta border-rule mb-5.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-b pb-4 text-[13px]">
                <img
                  src={AuthorIcon}
                  alt=""
                  className="border-panel-line size-7 rounded-full border object-cover"
                />
                <span>
                  by <strong className="text-ink">Shriyash Ghimire</strong>
                </span>
                {/* phones: the date moves down next to the stamp so line one fits */}
                <span className="max-sm:hidden">
                  {iso8061DateParser(post.createdAt)}
                </span>
                <span className="ml-auto">
                  {post.viewCount.toLocaleString()} reads
                </span>
                <span className="flex basis-full items-center gap-x-3.5">
                  <span className="sm:hidden">
                    {iso8061DateParser(post.createdAt)}
                  </span>
                  <span className="stamp stamp-mint">
                    <span className="sm:hidden">DUCK-CHECKED ✓</span>
                    <span className="max-sm:hidden">
                      FACT-CHECKED BY A RUBBER DUCK
                    </span>
                  </span>
                </span>
              </div>

              <div className="article-prose">
                <Markdown
                  rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeHighlight]}
                  remarkPlugins={[remarkGfm]}
                >
                  {post.content}
                </Markdown>
              </div>

              <div className="meta border-rule mt-7 flex flex-col gap-2.5 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0">
                  Thanks for reading all the way down here.
                </span>
                <div className="grid flex-none grid-cols-3 gap-2 sm:flex">
                  <LoveButton
                    love={love}
                    count={postLoveNum}
                    className="sm:min-w-[11.5rem] max-sm:[&>button]:justify-center"
                  />
                  <button
                    className="btn btn-ghost justify-center"
                    onClick={focusComment}
                  >
                    Comment <ArrowDownIcon aria-hidden="true" />
                  </button>
                  {/* phones only: the Toolbox (with its copy button) is hidden there */}
                  <CopyLinkButton className="btn btn-ghost justify-center md:hidden" />
                </div>
              </div>
            </div>
          </Panel>

          <Panel
            id="comments"
            title="Comments"
            aside={
              <>
                {comments.length}{" "}
                {comments.length === 1 ? "comment" : "comments"}
                <span className="max-sm:hidden">
                  {" "}
                  · please be nicer than YouTube
                </span>
              </>
            }
          >
            <AddComment
              postId={post.id}
              setComments={setComments}
              commentBoxRef={commentBoxRef}
              onCommentAdded={() => setCommentAddedTrigger((n) => n + 1)}
            />
            <ViewComments
              viewCommentRef={viewCommentRef}
              comments={comments}
              setComments={setComments}
            />
          </Panel>
        </div>

        <aside aria-label="Post tools">
          <div className="flex flex-col gap-2.5 md:sticky md:top-2.5">
            {/* on phones the sidebar sits under the comments, so the Toolbox is redundant there */}
            <div className="hidden md:block">
              <PostInteractToolBox
                commentBoxRef={commentBoxRef}
                love={love}
                loveCount={postLoveNum}
                commentCount={comments.length}
              />
            </div>
            <HirePanel on="post" />
            <UpNext currentId={post.id} />
            <SubNewsLetter compact className="order-first md:order-none" />
          </div>
        </aside>
      </div>
    </>
  );
}
