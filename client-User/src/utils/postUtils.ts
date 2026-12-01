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
  "Mercury is in retrograde, so all bugs today are legally Mercury's fault.",
  "Your code will compile on the first try. Screenshot it. Frame it.",
  "A rubber duck will give you excellent advice today. Listen to the duck.",
  "The stars align, and so do your divs. Finally.",
  "Today is a great day to push to production. The stars have read your tests.",
  "Your terminal has a good feeling about today. It told me in green text.",
  "A missing semicolon will find its way home. Reunions are beautiful.",
  "Expect a surprise. It's a feature this time, not a bug.",
  "Your WiFi signal will be strong, and so will your coffee.",
  "Lucky number: 200. Like the status code. Everything is OK.",
  "A stranger will star your repo. They have excellent taste.",
  "The cache will clear itself, and so will your mind. Namaste.",
  "Today your variable names will be so good, comments become optional.",
  "Venus enters the dependency tree. Expect love, and zero breaking changes.",
  "You will close more tabs than you open. A historic day.",
  "Your git history will tell a beautiful story today. Mostly fiction, but beautiful.",
  "The bug you're hunting is hiding in plain sight. Check line 42. It's always 42.",
  "A great idea will come to you in the shower. Bring a waterproof notepad.",
  "Your laptop fan will stay quiet today, out of respect.",
  "The cloud is on your side today. Literally, it's sunny.",
  "Good fortune smiles on those who read the docs. Rare, but powerful.",
  "Today you will explain recursion so well, you'll need to explain it again.",
  "Your next coffee will be the perfect temperature. Savor it.",
  "A pull request will be approved without a single comment. Miracles happen.",
  "Planets suggest a short walk. Bugs fear people who touch grass.",
  "Your keyboard will produce exactly the right shortcut on the first try.",
  "Dark mode or light mode? The universe says: yes.",
  "A friendly error message is coming your way. It even says please.",
  "Today's vibe: 0 warnings, 0 errors, 100% snacks.",
  "The motorcycle of fate is gassed up. Ride carefully, deploy boldly.",
  "Somewhere a server is running smoothly because of you. Take the win.",
];

export function todaysHoroscope(): { text: string; port: number } {
  // days since 1970 in the reader's own timezone, so it changes at their midnight
  const now = new Date();
  const day = Math.floor(
    (now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000,
  );
  return {
    text: HOROSCOPES[day % HOROSCOPES.length],
    port: [3000, 5173, 8080, 4200, 5432][day % 5],
  };
}
