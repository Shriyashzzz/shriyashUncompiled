import { useState } from "react";
import { Link, Navigate } from "react-router";
import { TrashIcon } from "@radix-ui/react-icons";
import { ConfirmDialog } from "../components/ConfirmDialog";
import useFetch from "../hooks/useFetch";
import { Panel } from "../components/Panel";
import { Loading } from "../components/Loading";
import { shortDate } from "../util/blog";

export type NewsLetter = {
  id: number;
  createdAt: Date;
  html: string;
  subject: string;
  draft: boolean;
};

export function Newsletters() {
  const { data, loading, error } = useFetch<{ data: Array<NewsLetter> }>(
    "/api/newsletter/getall",
    {
      credentials: "include",
    },
  );
  const [deleted, setDeleted] = useState<Set<number>>(new Set());
  const [rowError, setRowError] = useState("");

  const deleteDraft = async (l: NewsLetter) => {
    setRowError("");
    try {
      const response = await fetch(`/api/newsletter/delete/${l.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error(String(response.status));
      setDeleted((s) => new Set(s).add(l.id));
    } catch {
      setRowError(`Couldn't delete "${l.subject}". It's still there.`);
    }
  };

  if (error) {
    return (
      <Navigate
        to="/error"
        state={{
          title: "Couldn't load newsletters",
          message: "The server didn't answer. Try refreshing.",
        }}
        replace
      />
    );
  }
  if (loading) return <Loading label="Fetching your newsletters..." />;

  const letters = [...(data?.data ?? [])]
    .filter((l) => !deleted.has(l.id))
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  const drafts = letters.filter((l) => l.draft).length;

  return (
    <Panel
      title="Newsletters"
      aside={`${letters.length - drafts} sent · ${drafts} drafts`}
    >
      {rowError && (
        <p
          role="alert"
          className="border-rule text-down border-b px-3 py-2 text-[13px]"
        >
          {rowError}
        </p>
      )}
      {letters.length === 0 ? (
        <p className="text-ink-soft p-6 text-center text-[13px]">
          No newsletters yet. Your subscribers are refreshing their inboxes.{" "}
          <Link to="/new/newsletter" viewTransition>
            Write one
          </Link>
          .
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table min-w-[560px]">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Status</th>
                <th>Created</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {letters.map((l) => (
                <tr key={l.id}>
                  <td className="max-w-[420px]">
                    <Link
                      to={`/edit/newsletter/${l.id}`}
                      viewTransition
                      className="font-mono text-[13px] font-bold"
                    >
                      {l.subject || "(no subject)"}
                    </Link>
                  </td>
                  <td>
                    {l.draft ? (
                      <span className="stamp">DRAFT</span>
                    ) : (
                      <span className="stamp stamp-mint">SENT</span>
                    )}
                  </td>
                  <td className="text-ink-soft font-mono text-xs whitespace-nowrap">
                    {shortDate(l.createdAt)}
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/edit/newsletter/${l.id}`}
                        viewTransition
                        className={`btn !px-2 !py-1 ${l.draft ? "" : "btn-ghost"}`}
                      >
                        {l.draft ? "Edit" : "View"}
                      </Link>
                      {l.draft && (
                        <ConfirmDialog
                          trigger={
                            <button
                              className="btn btn-ghost !px-2 !py-1"
                              aria-label={`Delete draft "${l.subject}"`}
                            >
                              <TrashIcon aria-hidden="true" />
                            </button>
                          }
                          title="Delete this draft?"
                          description={
                            <>
                              "{l.subject}" hasn't been sent. Deleting it can't
                              be undone.
                            </>
                          }
                          confirmLabel="Delete draft"
                          danger
                          onConfirm={() => deleteDraft(l)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  );
}
