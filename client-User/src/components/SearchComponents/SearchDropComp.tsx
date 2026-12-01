import { iso8061DateParser } from "../../utils/ISO8061DateParser";
import { postNumber } from "../../utils/postUtils";

export interface SearchResult {
  id: number;
  title: string;
  createdAt: string;
  author: { username: string };
}

interface SearchCompParams {
  post: SearchResult;
  onPick: (id: number) => void;
}

export function SearchDropComp({ post, onPick }: SearchCompParams) {
  return (
    <button
      type="button"
      onClick={() => onPick(post.id)}
      className="border-rule hover:bg-site focus:bg-site block w-full border-b px-3 py-2 text-left last:border-b-0"
    >
      <span className="text-link block font-mono text-[13px] font-bold underline underline-offset-2">
        {post.title}
      </span>
      <span className="meta">
        {postNumber(post.id)} · {iso8061DateParser(String(post.createdAt))}
      </span>
    </button>
  );
}
