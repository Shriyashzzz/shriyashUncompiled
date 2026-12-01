import { useEffect, useState } from "react";

// same shape as AboutContent in server/src/ultility/aboutContent.ts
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
  welcome: string;
  hireText: string;
  hireStamp: string;
  hireLinks: AboutLink[];
  otherSites: AboutLink[];
  requirements: AboutRow[];
  homeHireBlurb: string;
  postHireBlurb: string;
}

// the About page and the Hire boxes on Home and post pages all use this,
// so it's fetched once per page load
let aboutPromise: Promise<AboutContent> | null = null;

function fetchAbout(): Promise<AboutContent> {
  if (!aboutPromise) {
    aboutPromise = fetch("/api/about")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
        return res.json();
      })
      .then((json) => json.about as AboutContent)
      .catch((err) => {
        aboutPromise = null;
        throw err;
      });
  }
  return aboutPromise;
}

export function useAbout() {
  const [about, setAbout] = useState<AboutContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchAbout()
      .then((a) => alive && setAbout(a))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  return { about, error, loading: about === null && error === null };
}
