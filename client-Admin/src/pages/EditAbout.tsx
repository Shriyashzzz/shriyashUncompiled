import { useEffect, useRef, useState } from "react";
import { useBlocker } from "react-router";
import { useSelector } from "react-redux";
import { MDXEditor, type MDXEditorMethods } from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import { AlertDialog } from "radix-ui";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ExternalLinkIcon,
  PlusIcon,
  TrashIcon,
} from "@radix-ui/react-icons";
import { Panel } from "../components/Panel";
import { Loading } from "../components/Loading";
import { editorPlugins } from "../components/editorPlugins";
import { BLOG_URL } from "../util/blog";
import type { RootState } from "../store/store";

// same shape as AboutContent in server/src/ultility/aboutContent.ts
interface Row {
  label: string;
  value: string;
}
interface LinkItem {
  label: string;
  url: string;
  note?: string;
}
interface AboutContent {
  status: string;
  profile: Row[];
  welcome: string;
  hireText: string;
  hireStamp: string;
  hireLinks: LinkItem[];
  otherSites: LinkItem[];
  requirements: Row[];
  homeHireBlurb: string;
  postHireBlurb: string;
}

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// up / down / delete buttons for one row in a list
function RowActions({
  index,
  count,
  onMove,
  onRemove,
  what,
}: {
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  what: string;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className="btn btn-ghost !px-1.5 !py-1"
        onClick={() => onMove(index - 1)}
        disabled={index === 0}
        aria-label={`Move ${what} up`}
      >
        <ArrowUpIcon />
      </button>
      <button
        type="button"
        className="btn btn-ghost !px-1.5 !py-1"
        onClick={() => onMove(index + 1)}
        disabled={index === count - 1}
        aria-label={`Move ${what} down`}
      >
        <ArrowDownIcon />
      </button>
      <button
        type="button"
        className="btn btn-ghost !px-1.5 !py-1"
        onClick={onRemove}
        aria-label={`Remove ${what}`}
      >
        <TrashIcon />
      </button>
    </div>
  );
}

function RowsEditor({
  rows,
  onChange,
  labelName = "Label",
  valueName = "Value",
}: {
  rows: Row[];
  onChange: (rows: Row[]) => void;
  labelName?: string;
  valueName?: string;
}) {
  const update = (i: number, patch: Partial<Row>) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="grid gap-2 p-2.5">
      {rows.map((r, i) => (
        <div
          key={i}
          className="grid items-center gap-2 sm:grid-cols-[180px_1fr_auto]"
        >
          <input
            className="field-input font-mono !text-xs font-bold"
            value={r.label}
            onChange={(e) => update(i, { label: e.target.value })}
            aria-label={`${labelName} ${i + 1}`}
            placeholder={labelName}
          />
          <input
            className="field-input"
            value={r.value}
            onChange={(e) => update(i, { value: e.target.value })}
            aria-label={`${valueName} ${i + 1}`}
            placeholder={valueName}
          />
          <RowActions
            index={i}
            count={rows.length}
            what={r.label || "row"}
            onMove={(to) => onChange(move(rows, i, to))}
            onRemove={() => onChange(rows.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <button
        type="button"
        className="btn btn-ghost w-fit"
        onClick={() => onChange([...rows, { label: "", value: "" }])}
      >
        <PlusIcon /> Add row
      </button>
    </div>
  );
}

function LinksEditor({
  links,
  onChange,
  withNote = false,
}: {
  links: LinkItem[];
  onChange: (links: LinkItem[]) => void;
  withNote?: boolean;
}) {
  const update = (i: number, patch: Partial<LinkItem>) =>
    onChange(links.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <div className="grid gap-2 p-2.5">
      {links.map((l, i) => (
        <div
          key={i}
          className={`grid items-center gap-2 ${
            withNote
              ? "sm:grid-cols-[180px_1fr_120px_auto]"
              : "sm:grid-cols-[180px_1fr_auto]"
          }`}
        >
          <input
            className="field-input"
            value={l.label}
            onChange={(e) => update(i, { label: e.target.value })}
            aria-label={`Link text ${i + 1}`}
            placeholder="Link text"
          />
          <input
            className="field-input font-mono !text-xs"
            value={l.url}
            onChange={(e) => update(i, { url: e.target.value })}
            aria-label={`Link address ${i + 1}`}
            placeholder="https://..., mailto:... or /feedback"
          />
          {withNote && (
            <input
              className="field-input"
              value={l.note ?? ""}
              onChange={(e) => update(i, { note: e.target.value })}
              aria-label={`Note ${i + 1}`}
              placeholder="note"
            />
          )}
          <RowActions
            index={i}
            count={links.length}
            what={l.label || "link"}
            onMove={(to) => onChange(move(links, i, to))}
            onRemove={() => onChange(links.filter((_, j) => j !== i))}
          />
        </div>
      ))}
      <button
        type="button"
        className="btn btn-ghost w-fit"
        onClick={() => onChange([...links, { label: "", url: "" }])}
      >
        <PlusIcon /> Add link
      </button>
    </div>
  );
}

export function EditAbout() {
  const theme = useSelector((s: RootState) => s.theme.value);
  const editorRef = useRef<MDXEditorMethods>(null);
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [saved, setSaved] = useState<string>(""); // JSON of the last saved version
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  useEffect(() => {
    fetch("/api/about", { credentials: "include" })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((json) => {
        setAbout(json.about);
        setSaved(JSON.stringify(json.about));
      })
      .catch(() => setLoadError("Couldn't load the About page content."));
  }, []);

  // the markdown editor can reformat on load, so once the content is in,
  // take the editor's version as the saved one
  const baselineTaken = useRef(false);
  useEffect(() => {
    if (!about || baselineTaken.current) return;
    // the flag is set inside the timeout: if the effect is cleaned up before
    // it fires (React dev mode runs effects twice), the next run retries
    const id = window.setTimeout(() => {
      const md = editorRef.current?.getMarkdown();
      if (md === undefined) return;
      baselineTaken.current = true;
      // only the welcome text is re-read: any field already edited stays
      // different from the saved copy, so it still counts as unsaved
      setAbout((a) => (a ? { ...a, welcome: md } : a));
      setSaved((prev) => JSON.stringify({ ...JSON.parse(prev), welcome: md }));
    }, 0);
    return () => window.clearTimeout(id);
  }, [about]);

  const dirty = about !== null && JSON.stringify(about) !== saved;

  // warn before leaving with unsaved changes (links inside the app)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty && currentLocation.pathname !== nextLocation.pathname,
  );
  // and closing or reloading the tab
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (loadError)
    return (
      <Panel title="About page">
        <p className="text-down p-4 text-[13px]">{loadError}</p>
      </Panel>
    );
  if (!about) return <Loading label="Loading the About page..." />;

  const set = <K extends keyof AboutContent>(key: K, value: AboutContent[K]) =>
    setAbout((a) => (a ? { ...a, [key]: value } : a));

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const body = {
        ...about,
        welcome: editorRef.current?.getMarkdown() ?? about.welcome,
      };
      const res = await fetch("/api/admin/about", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setMessage({
          ok: false,
          text: data?.message ?? `Couldn't save (${res.status}).`,
        });
        return;
      }
      setAbout(data.about);
      setSaved(JSON.stringify(data.about));
      setMessage({ ok: true, text: "Saved. It's live on the blog now." });
    } catch {
      setMessage({ ok: false, text: "Couldn't reach the server. Not saved." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-2.5">
        <div>
          <p className="font-mono text-[13px] font-bold">About page</p>
          <p className="field-hint">
            Everything on the blog's About page, plus the "Hire Shriyash" boxes
            on Home and post pages.
            {dirty && (
              <span className="text-down ml-2 font-mono font-bold">
                • unsaved changes
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            className="btn btn-ghost"
            href={`${BLOG_URL}/about`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on blog <ExternalLinkIcon aria-hidden="true" />
          </a>
          <button className="btn" onClick={save} disabled={saving || !dirty}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={`panel px-3 py-2 text-[13px] ${message.ok ? "text-up" : "text-down"}`}
        >
          {message.text}
        </p>
      )}

      <Panel title="Profile" aside="the table next to your photo">
        <RowsEditor
          rows={about.profile}
          onChange={(rows) => set("profile", rows)}
        />
      </Panel>

      <Panel title="Welcome text" aside="markdown, same editor as posts">
        <MDXEditor
          ref={editorRef}
          markdown={about.welcome}
          onChange={(md) => set("welcome", md)}
          plugins={editorPlugins}
          className={`uc-editor ${theme === "dark" ? "dark-theme" : ""}`}
          contentEditableClassName="article-prose uc-editor-content"
        />
      </Panel>

      <Panel
        title="Contact box"
        aside="top of the About sidebar · Contact Shriyash » links here"
      >
        <label className="block p-2.5">
          <span className="field-label">Title</span>
          <input
            className="field-input"
            value={about.status}
            onChange={(e) => set("status", e.target.value)}
            placeholder="Open to work"
          />
        </label>
        <label className="block px-2.5 pb-2.5">
          <span className="field-label">
            Text (markdown: **bold**, [link](https://...))
          </span>
          <textarea
            className="field-input min-h-[90px] resize-y"
            value={about.hireText}
            onChange={(e) => set("hireText", e.target.value)}
          />
        </label>
        <label className="block px-2.5 pb-2.5">
          <span className="field-label">
            Stamp on the title bar (leave empty to hide)
          </span>
          <input
            className="field-input font-mono font-bold uppercase"
            value={about.hireStamp}
            onChange={(e) => set("hireStamp", e.target.value)}
          />
        </label>
        <p className="field-label px-2.5">
          Buttons (the first one is the solid blue button)
        </p>
        <LinksEditor
          links={about.hireLinks}
          onChange={(links) => set("hireLinks", links)}
        />
      </Panel>

      <Panel title="My other sites">
        <LinksEditor
          links={about.otherSites}
          onChange={(links) => set("otherSites", links)}
          withNote
        />
      </Panel>

      <Panel title="How this site is built" aside="remove every row to hide it">
        <RowsEditor
          rows={about.requirements}
          onChange={(rows) => set("requirements", rows)}
        />
      </Panel>

      <Panel title="Hire Shriyash panels">
        <label className="block p-2.5">
          <span className="field-label">On the Home page</span>
          <textarea
            className="field-input min-h-[70px] resize-y"
            value={about.homeHireBlurb}
            onChange={(e) => set("homeHireBlurb", e.target.value)}
          />
        </label>
        <label className="block px-2.5 pb-2.5">
          <span className="field-label">Next to blog posts</span>
          <textarea
            className="field-input min-h-[70px] resize-y"
            value={about.postHireBlurb}
            onChange={(e) => set("postHireBlurb", e.target.value)}
          />
        </label>
      </Panel>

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
                You have unsaved changes to the About page. If you leave now,
                they're gone.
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
