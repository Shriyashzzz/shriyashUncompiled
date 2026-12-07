import type { NextFunction, Request, Response } from "express";
import { AppError } from "../ultility/error.js";

// small in-memory rate limit for guest actions, keyed by IP.
// only requests that succeed count, so a guest fixing a typo in the form
// doesn't burn through the limit. signed-in users skip it.
// it resets when the server restarts, which is fine for a blog
export function guestLimit(name: string, max: number, windowMs: number) {
  const hits = new Map<string, number[]>();

  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user) return next();
    const key = req.ip ?? "unknown";
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    hits.set(key, recent);
    if (recent.length >= max) {
      return next(
        new AppError(`Slow down a little, too many ${name} for now.`, 429),
      );
    }
    res.on("finish", () => {
      if (res.statusCode < 400) recent.push(Date.now());
    });
    // drop idle entries now and then so the map doesn't grow forever
    if (hits.size > 5000) {
      for (const [k, times] of hits)
        if (times.every((t) => now - t >= windowMs)) hits.delete(k);
    }
    next();
  };
}
