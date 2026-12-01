import type { NextFunction, Request, Response } from "express";
import queries from "../models/queries.js";
import { AppError } from "../ultility/error.js";

const MAX_PAGE = 20;
const DEFAULT_PAGE = 10;

// GET /api?cursor=<nextCursor>&limit=<n>, returns { posts, nextCursor }
const clientHomePageController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const limit = Number(req.query.limit);
  const take =
    Number.isInteger(limit) && limit > 0
      ? Math.min(limit, MAX_PAGE)
      : DEFAULT_PAGE;

  // cursor format: "<createdAt ISO>_<id>", as returned in nextCursor
  let cursor: { createdAt: Date; id: number } | undefined;
  if (typeof req.query.cursor === "string") {
    const [iso, idPart] = req.query.cursor.split("_");
    const createdAt = new Date(iso ?? "");
    const id = Number(idPart);
    if (Number.isNaN(createdAt.getTime()) || !Number.isInteger(id))
      return res.status(400).json({ message: "Invalid cursor" });
    cursor = { createdAt, id };
  }

  const result = await queries.getPublishedPosts(cursor, take);
  if (!result) return next(new AppError("Failed to query database", 500));
  res.json(result);
};

// GET /api/stats, returns { totals, mostRead, mostLoved, latest }
const siteStatsController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  const stats = await queries.getSiteStats();
  if (!stats) return next(new AppError("Failed to query database", 500));
  res.json(stats);
};

export { clientHomePageController, siteStatsController };
