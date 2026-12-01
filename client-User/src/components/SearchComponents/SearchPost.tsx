import { useState, useEffect, useId } from "react";
import { useNavigate } from "react-router";
import { useDebounce } from "../../hooks/useDebouncer";
import { SearchDropComp, type SearchResult } from "./SearchDropComp";

// header search box. the API returns up to 5 posts whose title matches
export function SearchPost() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const inputId = useId();

  useEffect(() => {
    let alive = true;
    const getQueryResult = async () => {
      if (!debouncedSearchTerm.trim()) {
        setResults([]);
        return;
      }
      try {
        const response = await fetch(
          `/api/search/blogtitle/${encodeURIComponent(debouncedSearchTerm)}`,
        );
        if (!response.ok) return alive && setResults([]);
        const data = await response.json();
        if (alive) setResults(data.posts ?? []);
      } catch {
        if (alive) setResults([]);
      }
    };
    getQueryResult();
    return () => {
      alive = false;
    };
  }, [debouncedSearchTerm]);

  const goTo = (id: number) => {
    setOpen(false);
    setSearchTerm("");
    navigate(`/viewpost/${id}`, { viewTransition: true });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (results[0]) goTo(results[0].id);
  };

  const showResults = open && searchTerm.trim() !== "";

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      className="relative flex w-full sm:w-[340px]"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor={inputId} className="sr-only">
        Search posts
      </label>
      <input
        id={inputId}
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        placeholder="Search the Uncompiled web..."
        autoComplete="off"
        className="border-mast-deep focus:outline-yellow min-w-0 flex-1 border border-r-0 bg-white px-2.5 py-[7px] text-[13px] text-[#111] placeholder:text-[#5a6475] focus:outline-2"
      />
      <button type="submit" className="btn-yellow">
        SEARCH!
      </button>

      {showResults && (
        <div className="border-panel-line bg-panel absolute top-full right-0 left-0 z-30 border shadow-[0_6px_16px_rgb(0_0_0/0.18)]">
          {results.length === 0 ? (
            <p className="text-ink-soft px-3 py-2.5 text-[13px]">
              {debouncedSearchTerm === searchTerm
                ? "No posts match that. Try fewer letters?"
                : "Searching..."}
            </p>
          ) : (
            results.map((post) => (
              <SearchDropComp key={post.id} post={post} onPick={goTo} />
            ))
          )}
        </div>
      )}
    </form>
  );
}
