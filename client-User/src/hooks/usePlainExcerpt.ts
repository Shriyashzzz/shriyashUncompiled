import { useMemo } from "react";
import { remark } from "remark";
import strip from "strip-markdown";

const stripper = remark().use(strip).freeze();

// turns a markdown excerpt into one line of plain text for previews.
// done synchronously during render, so the text is there on the first paint
// instead of popping in afterwards and pushing the page around
export function usePlainExcerpt(markdown: string): string {
  return useMemo(() => {
    const stripped = String(stripper.processSync(markdown));
    // strip-markdown leaves html entities like &#x20; in the text, decode them
    const decoded =
      new DOMParser().parseFromString(stripped, "text/html").body.textContent ??
      "";
    return decoded.replace(/\s+/g, " ").trim();
  }, [markdown]);
}
