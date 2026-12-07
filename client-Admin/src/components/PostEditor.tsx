import { useEffect, useRef, useState } from "react";
import { Link, useBlocker, useNavigate } from "react-router";
import { MDXEditor, type MDXEditorMethods } from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import { editorPlugins } from "./editorPlugins";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import rehypeHighlight from "rehype-highlight";
import { AlertDialog } from "radix-ui";
import { ExternalLinkIcon } from "@radix-ui/react-icons";
import { Switch } from "./Switch";
import { ConfirmDialog } from "./ConfirmDialog";
import { BLOG_URL } from "../util/blog";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";

interface Props {
  /** the post being edited, undefined for a new post */
  post?: Post;
  /** shown under the editor (comments on the edit page) */
  children?: React.ReactNode;
}

export function PostEditor({ post, children }: Props) {
  const navigate = useNavigate();
  const theme = useSelector((s: RootState) => s.theme.value);
  const editorRef = useRef<MDXEditorMethods>(null);
  const isNew = !post;

  const [title, setTitle] = useState(post?.title ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [published, setPublished] = useState(post?.published ?? false);
  const [authorNote, setAuthorNote] = useState(post?.authorNote ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // last saved values, used to detect unsaved changes.
  // the editor can reformat markdown on load, so read the content back after it mounts
  const baseline = useRef({
    title: post?.title ?? "",
    content: post?.content ?? "",
    published: post?.published ?? false,
    authorNote: post?.authorNote ?? "",
  });
  const leavingOnPurpose = useRef(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const md = editorRef.current?.getMarkdown();
      if (md !== undefined) {
        baseline.current.content = md;
        setContent(md);
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const dirty =
    title !== baseline.current.title ||
    content !== baseline.current.content ||
    published !== baseline.current.published ||
    authorNote !== baseline.current.authorNote;

  // warn before leaving with unsaved changes (links inside the app)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !leavingOnPurpose.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  // and closing or reloading the tab
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async () => {
    const markdown = editorRef.current?.getMarkdown() ?? content;
    if (!title.trim()) {
      setError("Give it a title first.");
      return;
    }
    if (!markdown.trim()) {
      setError("The post is empty.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch(
        isNew
          ? "/api/admin/posts/newpost"
          : `/api/admin/posts/update/${post.id}`,
        {
          credentials: "include",
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            content: markdown,
            published,
            authorNote: authorNote.trim(),
          }),
        },
      );
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(
          data?.message ??
            `The server refused (${response.status}). Nothing was saved.`,
        );
        return;
      }
      leavingOnPurpose.current = true;
      navigate("/", { viewTransition: true });
    } catch {
      setError("Couldn't reach the server. Nothing was saved.");
    } finally {
      setSaving(false);
    }
  };

  const deletePost = async () => {
    if (!post) return;
    try {
      const response = await fetch(`/api/admin/posts/delete/${post.id}`, {
        credentials: "include",
        method: "DELETE",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.message ?? "Couldn't delete the post.");
        return;
      }
      leavingOnPurpose.current = true;
      navigate("/", { viewTransition: true });
    } catch {
      setError("Couldn't reach the server. The post was not deleted.");
    }
  };

  // ask before publishing or changing a live post, not for drafts
  const goesLive = published;
  const saveLabel = saving
    ? "Saving..."
    : isNew
      ? published
        ? "Publish"
        : "Save draft"
      : published
        ? "Update live post"
        : "Save draft";
  const saveButton = (onClick?: () => void) => (
    <button className="btn" disabled={saving} onClick={onClick}>
      {saveLabel}
    </button>
  );

  return (
    <div className="flex flex-col gap-2.5">
      <nav aria-label="Breadcrumb" className="text-ink-soft px-0.5 text-xs">
        <Link to="/" viewTransition>
          Posts
        </Link>{" "}
        › {isNew ? "New post" : `Editing #${String(post.id).padStart(3, "0")}`}
        {dirty && (
          <span className="text-down ml-2 font-mono font-bold">
            • unsaved changes
          </span>
        )}
      </nav>

      <div className="panel flex flex-wrap items-center justify-between gap-3 p-2.5">
        <div className="flex items-center gap-2.5">
          <Switch
            checked={published}
            onCheckedChange={setPublished}
            label="Published"
          />
          <span className="font-mono text-xs font-bold">
            {published ? (
              <span className="stamp stamp-mint">LIVE</span>
            ) : (
              <span className="stamp">DRAFT</span>
            )}
          </span>
          <span className="field-hint">
            {published ? "Readers can see this." : "Only you can see this."}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isNew && post.published && (
            <a
              className="btn btn-ghost"
              href={`${BLOG_URL}/viewpost/${post.id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on blog <ExternalLinkIcon aria-hidden="true" />
            </a>
          )}
          {!isNew && (
            <ConfirmDialog
              trigger={<button className="btn btn-ghost">Delete</button>}
              title={
                post.published ? "Delete this post?" : "Delete this draft?"
              }
              description={
                <>
                  "{post.title}" and all of its comments and loves will be
                  deleted. There's no backup, so this can't be undone.
                </>
              }
              confirmLabel="Delete for good"
              danger
              onConfirm={deletePost}
            />
          )}
          {goesLive ? (
            <ConfirmDialog
              trigger={saveButton()}
              title={
                isNew || !post.published
                  ? "Publish this post?"
                  : "Update the live post?"
              }
              description={
                isNew || !post.published
                  ? "It goes up on the blog straight away, for everyone to read."
                  : "Readers will see the changes straight away. There's no version history to roll back to."
              }
              confirmLabel={isNew || !post.published ? "Publish" : "Update"}
              onConfirm={save}
            />
          ) : (
            saveButton(save)
          )}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="panel border-stamp text-down px-3 py-2 text-[13px]"
        >
          {error}
        </p>
      )}

      <label className="panel block p-2.5">
        <span className="field-label">Title</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Something a recruiter would click"
          className="field-input font-display !text-[26px] !font-extrabold tracking-[-0.02em] [font-stretch:85%]"
        />
      </label>

      <label className="panel block p-2.5">
        <span className="field-label">Author's note (optional)</span>
        <input
          value={authorNote}
          onChange={(e) => setAuthorNote(e.target.value)}
          maxLength={200}
          placeholder="A line about writing this one. Shows on the home page while it's the newest post."
          className="field-input"
        />
        <span className="field-hint mt-1 block">
          {authorNote.length}/200 · leave empty for no note
        </span>
      </label>

      <section className="panel">
        <div
          role="tablist"
          aria-label="Editor mode"
          className="bg-bar flex items-center justify-between px-2 py-1.5"
        >
          <div className="flex">
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className="tab aria-selected:!text-bar -ml-px border-white/40 first:ml-0 aria-selected:!bg-white aria-[selected=false]:bg-transparent aria-[selected=false]:text-white"
              >
                {t === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
          <small className="font-mono text-xs text-white">
            {content.split(/\s+/).filter(Boolean).length.toLocaleString()} words
          </small>
        </div>

        {/* hidden instead of unmounted so undo history isn't lost */}
        <div hidden={tab !== "write"}>
          <MDXEditor
            ref={editorRef}
            markdown={post?.content ?? ""}
            onChange={setContent}
            plugins={editorPlugins}
            className={`uc-editor ${theme === "dark" ? "dark-theme" : ""}`}
            contentEditableClassName="article-prose uc-editor-content"
            placeholder="Start uncompiling..."
          />
        </div>

        {tab === "preview" && (
          <div className="px-4 pt-5 pb-7 sm:px-8.5">
            <p className="field-hint mb-3">
              This is how readers will see it on the blog.
            </p>
            <h1 className="font-display mb-4 max-w-[24ch] text-[30px] leading-[1.04] font-extrabold tracking-[-0.025em] text-balance [font-stretch:85%] sm:text-[40px]">
              {title || "(untitled)"}
            </h1>
            <div className="article-prose">
              <Markdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw, rehypeSanitize, rehypeHighlight]}
              >
                {content}
              </Markdown>
            </div>
          </div>
        )}
      </section>

      {children}

      {/* unsaved changes popup */}
      <AlertDialog.Root
        open={blocker.state === "blocked"}
        onOpenChange={(open) => !open && blocker.reset?.()}
      >
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="dialog-overlay" />
          <AlertDialog.Content className="dialog-content">
            <AlertDialog.Title className="panel-bar">
              Leave without saving?
            </AlertDialog.Title>
            <div className="p-4">
              <AlertDialog.Description className="text-[13px]">
                You have unsaved changes to this post. If you leave now, they're
                gone.
              </AlertDialog.Description>
              <div className="mt-4 flex justify-end gap-2">
                <AlertDialog.Cancel asChild>
                  <button className="btn" onClick={() => blocker.reset?.()}>
                    Keep editing
                  </button>
                </AlertDialog.Cancel>
                <AlertDialog.Action asChild>
                  <button
                    className="btn btn-ghost"
                    onClick={() => blocker.proceed?.()}
                  >
                    Discard changes
                  </button>
                </AlertDialog.Action>
              </div>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </div>
  );
}
