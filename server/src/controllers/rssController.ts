import type { NextFunction, Request, Response } from "express";
import queries from "../models/queries.js";
import { AppError } from "../ultility/error.js";

const FEED_SIZE = 20;

const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

// "]]>" would close the CDATA block early, so split it across two blocks
const cdata = (text: string) =>
  `<![CDATA[${text.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

// where the reader site lives. CLIENT_USER_URL is already set for CORS in prod
function siteUrl(req: Request) {
  const fromEnv = process.env.CLIENT_USER_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return `${req.protocol}://${req.get("x-forwarded-host") ?? req.get("host")}`;
}

// GET /api/rss.xml, the newest published posts as an RSS 2.0 feed
const rssController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = await queries.getPublishedPosts(undefined, FEED_SIZE);
  if (!result) return next(new AppError("Failed to query database", 500));

  const site = siteUrl(req);
  const items = result.posts
    .map((post) => {
      const link = `${site}/viewpost/${post.id}`;
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${post.createdAt.toUTCString()}</pubDate>
      <description>${cdata(`${post.excerpt}…`)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Shriyash Uncompiled!</title>
    <link>${site}/</link>
    <atom:link href="${site}/api/rss.xml" rel="self" type="application/rss+xml"/>
    <description>A dev blog by Shriyash: backend, emulation hacks and side projects. New posts whenever the code compiles.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;

  res.type("application/rss+xml; charset=utf-8");
  res.set("Cache-Control", "public, max-age=900");
  res.send(xml);
};

export { rssController };
