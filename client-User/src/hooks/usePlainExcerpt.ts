import { useEffect, useState } from "react";
import { remark } from "remark";
import strip from "strip-markdown";

// turns a markdown excerpt into one line of plain text for previews
export function usePlainExcerpt(markdown: string): string {
  const [text, setText] = useState("");

  useEffect(() => {
    let alive = true;
    remark()
      .use(strip)
      .process(markdown)
      .then((file) => {
        if (!alive) return;
        // strip-markdown leaves html entities like &#x20; in the text, decode them
        const decoded =
          new DOMParser().parseFromString(String(file), "text/html").body
            .textContent ?? "";
        setText(decoded.replace(/\s+/g, " ").trim());
      });
    return () => {
      alive = false;
    };
  }, [markdown]);

  return text;
}
