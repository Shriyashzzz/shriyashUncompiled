import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { AppError } from "../ultility/error.js";
import {
  ABOUT_KEY,
  defaultAbout,
  parseAbout,
  type AboutContent,
} from "../ultility/aboutContent.js";

// GET /api/about (public). falls back to the defaults until it's saved once
const getAbout = async (_req: Request, res: Response) => {
  try {
    const row = await prisma.siteContent.findUnique({
      where: { key: ABOUT_KEY },
    });
    // merge so fields added later still have a value for older saved content
    const about: AboutContent = {
      ...defaultAbout,
      ...((row?.data as Partial<AboutContent>) ?? {}),
    };
    return res.status(200).json({ about, updatedAt: row?.updatedAt ?? null });
  } catch (e) {
    // most likely the SiteContent table doesn't exist yet (migration not run).
    // show the defaults instead of breaking the About page
    console.error("about: falling back to defaults:", e);
    return res.status(200).json({ about: defaultAbout, updatedAt: null });
  }
};

// PUT /api/admin/about (admin). replaces the whole about content
const updateAbout = async (req: Request, res: Response, next: NextFunction) => {
  const parsed = parseAbout(req.body);
  if (!parsed.ok) return res.status(400).json({ message: parsed.error });
  try {
    const row = await prisma.siteContent.upsert({
      where: { key: ABOUT_KEY },
      create: { key: ABOUT_KEY, data: parsed.data as object },
      update: { data: parsed.data as object },
    });
    return res.status(200).json({ about: row.data, updatedAt: row.updatedAt });
  } catch (e) {
    console.error(e);
    return next(new AppError("Failed to save the about page", 500));
  }
};

export { getAbout, updateAbout };
