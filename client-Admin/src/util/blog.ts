// Public blog address, for "View on blog" links.
export const BLOG_URL: string =
  (import.meta.env.VITE_BLOG_SITE_ADDRESS as string | undefined)?.replace(
    /\/$/,
    "",
  ) ?? "https://blog.shriyash.dev";

export const shortDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
