import { useEffect, useRef, useState } from "react";
import { Link, useBlocker, useNavigate } from "react-router";
import Editor, { type ContentEditableEvent } from "react-simple-wysiwyg";
import { AlertDialog } from "radix-ui";
import { ConfirmDialog } from "./ConfirmDialog";
import { Panel } from "./Panel";
import type { NewsLetter } from "../pages/Newsletters";
import { shortDate } from "../util/blog";

interface Props {
  /** the letter being edited, undefined for a new one */
  letter?: NewsLetter;
}

// write, save or send a newsletter. sent letters are read only
export function NewsletterEditor({ letter }: Props) {
  const navigate = useNavigate();
  const isNew = !letter;
  const isSent = letter ? !letter.draft : false;

  const [subject, setSubject] = useState(letter?.subject ?? "");
  const [html, setHtml] = useState(letter?.html ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const leavingOnPurpose = useRef(false);

  const dirty =
    !isSent &&
    (subject !== (letter?.subject ?? "") || html !== (letter?.html ?? ""));

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !leavingOnPurpose.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const submit = async (isDraft: boolean) => {
    if (!subject.trim()) return setError("Add a subject line first.");
    if (!html.trim()) return setError("The newsletter is empty.");
    setBusy(true);
    setError("");
    try {
      const response = await fetch(
        isNew ? "/api/newsletter/create" : `/api/newsletter/patch/${letter.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: subject.trim(), html, isDraft }),
        },
      );
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(
          data?.message ??
            `The server refused (${response.status}). Nothing was ${isDraft ? "saved" : "sent"}.`,
        );
        return;
      }
      leavingOnPurpose.current = true;
      navigate("/home/newsletters", { viewTransition: true });
    } catch {
      setError(
        `Couldn't reach the server. Nothing was ${isDraft ? "saved" : "sent"}.`,
      );
    } finally {
      setBusy(false);
    }
  };

  const deleteDraft = async () => {
    if (!letter) return;
    setError("");
    try {
      const response = await fetch(`/api/newsletter/delete/${letter.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.message ?? "Couldn't delete the draft.");
        return;
      }
      leavingOnPurpose.current = true;
      navigate("/home/newsletters", { viewTransition: true });
    } catch {
      setError("Couldn't reach the server. The draft was not deleted.");
    }
  };

  return (
    <div className="flex flex-col gap-2.5">
      <nav aria-label="Breadcrumb" className="text-ink-soft px-0.5 text-xs">
        <Link to="/home/newsletters" viewTransition>
          Newsletters
        </Link>{" "}
        › {isNew ? "New newsletter" : isSent ? "Sent letter" : "Editing draft"}
        {dirty && (
          <span className="text-down ml-2 font-mono font-bold">
            • unsaved changes
          </span>
        )}
      </nav>

      {isSent ? (
        <div className="panel flex flex-wrap items-center gap-3 p-2.5">
          <span className="stamp stamp-mint">SENT</span>
          <span className="field-hint">
            Sent {letter && shortDate(letter.createdAt)}. Emails can't be
            unsent, so this is read-only.
          </span>
        </div>
      ) : (
        <div className="panel flex flex-wrap items-center justify-between gap-3 p-2.5">
          <span className="field-hint">
            Drafts stay here. Sending emails every subscriber straight away.
          </span>
          <div className="flex flex-wrap gap-2">
            {!isNew && (
              <ConfirmDialog
                trigger={
                  <button className="btn btn-ghost">Delete draft</button>
                }
                title="Delete this draft?"
                description={
                  <>
                    "{letter.subject}" hasn't been sent. Deleting it can't be
                    undone.
                  </>
                }
                confirmLabel="Delete draft"
                danger
                onConfirm={deleteDraft}
              />
            )}
            <button
              className="btn btn-ghost"
              disabled={busy}
              onClick={() => submit(true)}
            >
              {busy ? "Saving..." : "Save draft"}
            </button>
            <ConfirmDialog
              trigger={
                <button className="btn" disabled={busy}>
                  Send to subscribers
                </button>
              }
              title="Send this newsletter?"
              description={
                <>
                  "{subject || "(no subject)"}" will be emailed to every
                  subscriber right away. Emails can't be recalled.
                </>
              }
              confirmLabel="Send it"
              onConfirm={() => submit(false)}
            />
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="panel text-down px-3 py-2 text-[13px]">
          {error}
        </p>
      )}

      <label className="panel block p-2.5">
        <span className="field-label">Subject line</span>
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          readOnly={isSent}
          placeholder="You've got mail: new post inside"
          className="field-input !text-[15px] font-bold"
        />
      </label>

      {isSent ? (
        <Panel title="As subscribers received it">
          {/* sandboxed so scripts in the email html can't run */}
          <iframe
            title="Sent newsletter"
            sandbox=""
            srcDoc={html}
            className="h-[520px] w-full bg-white"
          />
        </Panel>
      ) : (
        <div className="uc-wysiwyg">
          <Editor
            value={html}
            onChange={(e: ContentEditableEvent) => setHtml(e.target.value)}
          />
        </div>
      )}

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
                You have unsaved changes to this newsletter. If you leave now,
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
