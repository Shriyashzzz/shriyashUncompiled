// helpers for the post lists

export const postNumber = (id: number): string =>
  `#${String(id).padStart(3, "0")}`;

const THUMB_COLORS = ["#0754d0", "#5b3f8c", "#0a7a28", "#b3501e"];
export const thumbColor = (id: number): string =>
  THUMB_COLORS[id % THUMB_COLORS.length];

export const shortDate = (iso: string): string =>
  new Date(iso)
    .toLocaleDateString("en-US", { month: "short", day: "2-digit" })
    .toUpperCase();

export const readingMinutes = (markdown: string): number =>
  Math.max(1, Math.round(markdown.split(/\s+/).filter(Boolean).length / 200));

// remember which posts this browser opened (for the READ stamp)
const READ_KEY = "uncompiled_read_posts";

export function getReadPosts(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? "[]"));
  } catch {
    return new Set();
  }
}

export function markPostRead(id: number): void {
  const read = getReadPosts();
  read.add(id);
  localStorage.setItem(READ_KEY, JSON.stringify([...read]));
}

const HOROSCOPES = [
  "Mercury is in retrograde. Do not force-push to main. A stranger will star your repo by Thursday.",
  "Your build passes on the first try today. Do not tell anyone, it will not happen again.",
  "A missing semicolon is closer than you think. Trust your linter, not your heart.",
  "Today is a good day to delete code. The fewer lines, the fewer bugs.",
  "Someone will ask you to center a div. Be kind. We were all there once.",
  "Your node_modules folder grows heavier. Consider a gentle npm prune.",
  "The stars suggest writing the test before the bug finds you.",
];

export function todaysHoroscope(): { text: string; port: number } {
  const day = Math.floor(Date.now() / 86_400_000);
  return {
    text: HOROSCOPES[day % HOROSCOPES.length],
    port: [3000, 5173, 8080, 4200, 5432][day % 5],
  };
}
