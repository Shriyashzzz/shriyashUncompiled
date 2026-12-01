// About page content. Stored in the SiteContent table under the key "about";
// these defaults are used until it's saved from the CMS for the first time.

export interface AboutLink {
  label: string;
  url: string;
  note?: string;
}

export interface AboutRow {
  label: string;
  value: string;
}

export interface AboutContent {
  status: string;
  profile: AboutRow[];
  welcome: string; // markdown
  hireText: string; // markdown
  hireStamp: string;
  hireLinks: AboutLink[];
  otherSites: AboutLink[];
  requirements: AboutRow[];
  homeHireBlurb: string;
  postHireBlurb: string;
}

export const ABOUT_KEY = "about";

export const defaultAbout: AboutContent = {
  status: "Open to opportunities",
  profile: [
    { label: "Name", value: "Shriyash Ghimire" },
    {
      label: "Title",
      value:
        "Webmaster, full-stack developer, and the only person who reads the server logs",
    },
    { label: "Location", value: "Bay Area, CA" },
    {
      label: "Education",
      value: "Computer Science, College of San Mateo (transfer track)",
    },
    { label: "Interests", value: "Backend, emulation hacks, manga & anime" },
    {
      label: "Off the clock",
      value: "Hiking, riding my motorcycle, movies, coffee",
    },
    { label: "Mood", value: "Uncompiled, but optimistic" },
  ],
  welcome: `Hi, and thanks for stopping by (hi Mom).

I'm Shriyash, a full-stack developer and CS student. This portal is where I uncompile my thoughts, ideas, experiments, life events and the occasional tomfoolery. It's mostly tech. Away from the keyboard, I'm out on a trail, riding my motorcycle, or in a theater seat for whatever just came out. Anime and manga cover the rest.

Lately I've been doing things to iPads that Apple did not intend: running Switch games natively on one, and turning the iPad Air I take uni notes on into a PS2. I also spent a while untangling sessions vs. JWTs, for anyone learning backend like I am.

## Why build my own?

I used to write on Medium and LinkedIn, until Medium's paywall started blocking readers from my own articles. Rather than accept that, I did the reasonable thing and built an entire publishing platform from scratch. The Odin Project gave me the perfect excuse.

## What I'm working on

I'm finishing my CS degree at the College of San Mateo and I'm hungry for real-world exposure. On the side I build and maintain [Manga Tracker](https://mangatracker.xyz). It keeps track of where I am in every series and finds the cheapest price for the next volume, which matters a lot on a broke student's budget. Now about 800 people use it every day, and I've been maintaining it ever since. I'm currently rewriting it as a native app in React Native.

Thanks for visiting. [Say hi on the Feedback page](/feedback), I read every one.\\
Shriyash`,
  hireText:
    "**Hiring or collaborating?** I'm open to internships and junior roles, and I answer every message myself, since nobody else works here.",
  hireStamp: "OPEN TO WORK",
  hireLinks: [
    { label: "Visit shriyash.dev »", url: "https://shriyash.dev/" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/shriyashdev/" },
    { label: "GitHub", url: "https://github.com/Shriyashzzz" },
    { label: "E-mail me", url: "mailto:ghimires1@my.smccd.edu" },
    { label: "Send feedback", url: "/feedback" },
  ],
  otherSites: [
    { label: "Manga Tracker", url: "https://mangatracker.xyz", note: "live" },
    {
      label: "Where's Waldo",
      url: "https://where-is-waldo.shriyash.dev/",
      note: "game",
    },
    {
      label: "tailwindcss-highlights-v4",
      url: "https://www.npmjs.com/package/tailwindcss-highlights-v4",
      note: "npm",
    },
    {
      label: "dotcom.os",
      url: "https://shriyashzzz.github.io/dotcom-os/",
      note: "zsh theme",
    },
    {
      label: "All projects",
      url: "https://shriyash.dev/#/projects",
      note: "shriyash.dev",
    },
  ],
  requirements: [
    {
      label: "Front end",
      value:
        "React 19, TypeScript, Tailwind, Redux Toolkit, React Router, Radix",
    },
    { label: "Back end", value: "Express 5, Prisma, PostgreSQL (Supabase)" },
    { label: "Auth", value: "Passport JWT in httpOnly cookies, bcrypt" },
    { label: "Mail", value: "BullMQ + Redis queue, Resend, NodeMailer" },
    {
      label: "Also included",
      value: "A separate admin CMS. Hand-rolled, no templates.",
    },
    { label: "Minimum RAM", value: "One cup of coffee" },
  ],
  homeHireBlurb:
    "Finishing a CS degree at College of San Mateo. Open to internships and junior roles. Fluent in React, Express, Postgres and dial-up noises.",
  postHireBlurb:
    "Liked how this was explained? The author is open to internships and junior roles.",
};

// checks a PUT body. returns the cleaned content, or an error message
export function parseAbout(
  body: unknown,
): { ok: true; data: AboutContent } | { ok: false; error: string } {
  if (!body || typeof body !== "object")
    return { ok: false, error: "Body must be an object" };
  const b = body as Record<string, unknown>;

  const str = (key: string, max: number) => {
    const v = b[key];
    if (typeof v !== "string") throw new Error(`${key} must be text`);
    if (v.length > max)
      throw new Error(`${key} is too long (max ${max} characters)`);
    return v.trim();
  };
  const safeUrl = (url: string, where: string) => {
    // http(s), mailto, or a path on the blog. blocks javascript: and similar
    if (!/^(https?:\/\/|mailto:|\/)/i.test(url))
      throw new Error(`${where}: link must start with https://, mailto: or /`);
    return url;
  };
  const rows = (key: string): AboutRow[] => {
    const v = b[key];
    if (!Array.isArray(v) || v.length > 30)
      throw new Error(`${key} must be a list (max 30)`);
    return v.map((r, i) => {
      if (!r || typeof r.label !== "string" || typeof r.value !== "string")
        throw new Error(`${key} row ${i + 1} needs a label and a value`);
      return {
        label: r.label.trim().slice(0, 80),
        value: r.value.trim().slice(0, 300),
      };
    });
  };
  const links = (key: string): AboutLink[] => {
    const v = b[key];
    if (!Array.isArray(v) || v.length > 30)
      throw new Error(`${key} must be a list (max 30)`);
    return v.map((l, i) => {
      if (!l || typeof l.label !== "string" || typeof l.url !== "string")
        throw new Error(`${key} link ${i + 1} needs a label and a url`);
      return {
        label: l.label.trim().slice(0, 80),
        url: safeUrl(l.url.trim(), `${key} link ${i + 1}`),
        ...(typeof l.note === "string" && l.note.trim()
          ? { note: l.note.trim().slice(0, 40) }
          : {}),
      };
    });
  };

  try {
    return {
      ok: true,
      data: {
        status: str("status", 120),
        profile: rows("profile"),
        welcome: str("welcome", 20000),
        hireText: str("hireText", 2000),
        hireStamp: str("hireStamp", 40),
        hireLinks: links("hireLinks"),
        otherSites: links("otherSites"),
        requirements: rows("requirements"),
        homeHireBlurb: str("homeHireBlurb", 500),
        postHireBlurb: str("postHireBlurb", 500),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Invalid content",
    };
  }
}
