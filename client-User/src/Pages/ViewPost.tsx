import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import "highlight.js/styles/github-dark.css";
import useFetch from "../hooks/useFetch";
import { useSiteStats } from "../hooks/usePosts";
import { MySpinner } from "../components/MySpinner";
import { Comment, ViewComments } from "../components/ViewComment";
import { AddComment } from "../components/AddComment";
import { PostInteractToolBox } from "../components/PostInteractToolBox";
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
        <Link to="/" viewTransition>
          The Archive
        </Link>{" "}
        › Post {postNumber(post.id)}
      </nav>

      <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_250px]">
        <div className="flex min-w-0 flex-col gap-2.5">
          <Panel
            as="article"
            title={`Post ${postNumber(post.id)}`}
            aside={`${minutes} min read · about ${cups} cup${cups > 1 ? "s" : ""} of coffee`}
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
                <span>{iso8061DateParser(post.createdAt)}</span>
                <span>{post.viewCount.toLocaleString()} reads</span>
                <span>{postLoveNum ?? 0} loves</span>
                <span className="stamp stamp-mint">
                  FACT-CHECKED BY A RUBBER DUCK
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

              <div className="meta border-rule mt-7 flex flex-wrap items-center justify-between gap-2.5 border-t pt-4">
                <span>Thanks for reading all the way down here.</span>
                <button className="btn" onClick={focusComment}>
                  Sign the guestbook <ArrowDownIcon aria-hidden="true" />
                </button>
              </div>
            </div>
          </Panel>

          <Panel
            id="guestbook"
            title="Guestbook"
            aside={`${comments.length} ${comments.length === 1 ? "entry" : "entries"} · please be nicer than YouTube`}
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
            <PostInteractToolBox
              commentBoxRef={commentBoxRef}
              postId={post.id}
              loveCount={postLoveNum}
              commentCount={comments.length}
              setPostLoveNum={setPostLoveNum}
            />
            <HirePanel on="post" />
            <UpNext currentId={post.id} />
            <SubNewsLetter compact />
          </div>
        </aside>
      </div>
    </>
  );
}
