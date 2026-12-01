import type { Request, Response, NextFunction } from "express";
import {
  validationResult,
  matchedData,
  body,
  param,
  query,
} from "express-validator";
import { AppError } from "../ultility/error.js";
import queries from "../models/queries.js";
import {
  generateSubscriberToken,
  verifySubscribersToken,
} from "../ultility/getSubscriberToken.js";
import { prisma } from "../config/prisma.js";
import adminQueries from "../models/adminQueries.js";
import type { QueryResponse } from "../models/adminQueries.js";
import type { TypeNewsLetter } from "../models/adminQueries.js";
import type { NewsLetter } from "../generated/prisma/client.js";
import { EmailjobQueue } from "../jobs/newletter.job.js";
import "../workers/newsletter.worker.js";

const validationEmail = [
  body("email").isEmail().withMessage("400: Invalid Email"),
];

const validationToken = [
  query("token")
    .trim()
    .notEmpty()
    .isString()
    .withMessage("Invalid Token query"),
];

const signUp = [
  ...validationEmail,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return next(new AppError("Inavlid Email", 400));
    }
    const { email } = matchedData(req);
    try {
      const token = generateSubscriberToken(email);
      if (!token) return next(new AppError("Server Error", 500, true));
      const response = await queries.signUpNewsLetter(email, token);
      if (response.ok) {
        EmailjobQueue.add(
          "send-welcome-script",
          { email, token },
          {
            attempts: 3,
            backoff: { type: "exponential", delay: 5000 },
            removeOnComplete: true,
          },
        ).catch((err) => console.error("welcome enqueue failed", err));
        return res.status(200).json({
          message: "successfully subscribed to the newsletter",
        });
      } else if (response.data && !response.ok && response.data.duplicate) {
        return next(new AppError("User already Subscribed", 409));
      }
      return next(new AppError("Error Subscribing", 500));
    } catch (e) {
      return next(new AppError("Error Subscribing", 500));
    }
  },
];

// validate token using express-validator later
const unsubscribe = [
  ...validationToken,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    const { token } = matchedData(req);
    if (!errors.isEmpty()) {
      return res.status(400);
    }
    if (req.method !== "GET" && req.method !== "POST")
      return res.sendStatus(405); //invalid request method
    if (!verifySubscribersToken(token)) {
      return res.status(401); // invalid token
    }
    await prisma.newsSubscribers.deleteMany({
      where: { userToken: token },
    });
    if (req.method === "POST") return res.sendStatus(200);
    res.send("<h1>You've been unsubscribed.</h1>");
  },
];

const validation_body_newsLetter = [
  body("subject")
    .trim()
    .notEmpty()
    .isString()
    .withMessage("Email subject cannot be empty!"),
  body("html").trim().notEmpty().withMessage("Content cannot be empty!"),
  body("isDraft").isBoolean().withMessage("draft status cannot be empty"),
];

// adds one email job per subscriber. resolves only when every job is in the queue
function queueNewsletter(
  subscribers: { email: string; userToken: string }[],
  subject: string,
  html: string,
) {
  return Promise.all(
    subscribers.map((sub) =>
      EmailjobQueue.add(
        "send-newsletter",
        { email: sub.email, token: sub.userToken, subject, html },
        {
          attempts: 3,
          priority: 1,
          removeOnComplete: true,
          removeOnFail: {
            age: 24 * 3600, // keep up to 24 hours
          },
        },
      ),
    ),
  );
}

const createNewsLetter = [
  ...validation_body_newsLetter,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ message: "Invalid request payload!" });
    }

    const { subject, html, isDraft } = matchedData(req);

    // get subscribers before saving, so a failure here doesn't leave a letter marked as sent
    let subscribers: { email: string; userToken: string }[] = [];
    if (!isDraft) {
      const subResponse = await adminQueries.getSubscribers();
      if (!subResponse.ok || !subResponse.data)
        return next(new AppError("Error fetching subscribers", 500, false));
      subscribers = subResponse.data;
    }

    // always saved as a draft first, then marked as sent once the emails are queued
    const response: QueryResponse<TypeNewsLetter> =
      await adminQueries.createNewsLetter(subject, html, true);
    if (!response.ok || !response.data)
      return next(new AppError("Unable to create a new newsletter", 500, true));
    let letter = response.data.new_NewsLetter;

    if (!isDraft) {
      try {
        await queueNewsletter(subscribers, subject, html);
      } catch (e) {
        console.error(e);
        return res.status(502).json({
          message:
            "Saved as a draft, but the emails couldn't be queued. Try sending again.",
          letter,
        });
      }
      letter = await prisma.newsLetter.update({
        where: { id: letter.id },
        data: { draft: false },
      });
    }

    return res.status(200).json({
      message: "Succesfully created a new newsletter!",
      letter,
    });
  },
];

const validation_Letter_Id_Query = [
  param("letterId")
    .trim()
    .notEmpty()
    .isNumeric()
    .withMessage("No letter Id param passed with the request."),
];

const getNewsLetter = [
  ...validation_Letter_Id_Query,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError("Invalid newletter id param", 400, false));

    const { letterId } = matchedData(req);
    const numId: number = parseInt(letterId);
    const response = await adminQueries.getNewsLetter(numId);
    if (response.ok && response.data) {
      return res.status(200).json({
        message: "Successful fetching the newsletter",
        letter: response.data.letter,
      });
    }
    return next(new AppError("Error fetching the NewsLetter", 500, false));
  },
];

const validation_patch_newsletter = [
  body("subject")
    .optional()
    .trim()
    .notEmpty()
    .isString()
    .withMessage("Email subject cannot be empty!"),
  body("html")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Content cannot be empty!"),
  body("isDraft").isBoolean().withMessage("draft status cannot be empty"),
];

const updateNewsLetter = [
  ...validation_Letter_Id_Query,
  ...validation_patch_newsletter,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return next(new AppError("Invalid reqest payload", 500, false));
    const { html, isDraft, subject, letterId } = matchedData(req);
    const id: number = parseInt(letterId);
    const response = await adminQueries.getNewsLetter(id);
    if (!response.ok || !response.data)
      return res.status(404).json({ message: "Newsletter not found" });
    if (response.data.letter.draft == false)
      return res
        .status(405)
        .json({ message: "Sent Email's cannot be taken back" });

    // saving a draft
    if (isDraft) {
      const updated = await adminQueries.updateNewsLetter(
        id,
        html,
        subject,
        true,
      );
      if (!updated.ok)
        return res
          .status(502)
          .json({ message: "unable to update the newsleter db" });
      return res.status(200).json({
        message: "Succedfully updated the newsletter",
        updatedLetter: updated.data?.letter,
        letterId,
      });
    }

    // sending a draft
    const subResponse = await adminQueries.getSubscribers();
    if (!subResponse.ok || !subResponse.data)
      return next(new AppError("Error fetching subscribers", 500, false));

    // only one request can switch the letter from draft to sent, so two clicks
    // (or two tabs) can't email everyone twice
    const claimed = await prisma.newsLetter.updateMany({
      where: { id, draft: true },
      data: {
        ...(html ? { html } : {}),
        ...(subject ? { subject } : {}),
        draft: false,
      },
    });
    if (claimed.count === 0)
      return res
        .status(409)
        .json({ message: "This newsletter was already sent" });

    const letter = await prisma.newsLetter.findUniqueOrThrow({ where: { id } });
    try {
      await queueNewsletter(subResponse.data, letter.subject, letter.html);
    } catch (e) {
      console.error(e);
      await prisma.newsLetter.update({ where: { id }, data: { draft: true } });
      return res.status(502).json({
        message:
          "The emails couldn't be queued, so it's still a draft. Try again.",
      });
    }

    return res.status(200).json({
      message: "Succedfully updated the newsletter",
      updatedLetter: letter,
      letterId,
    });
  },
];

const getAllNewsletters = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const response = await adminQueries.getAllNewsLetter();
  if (!response.ok)
    return next(
      new AppError(
        "Server Error fetching newsletter from the database",
        500,
        true,
      ),
    );
  return res
    .status(200)
    .json({ message: "Successful fetching newsletters", data: response.data });
};

// DELETE /api/newsletter/delete/:letterId (drafts only, sent letters are kept)
const deleteNewsLetter = [
  ...validation_Letter_Id_Query,
  async (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return next(new AppError("Invalid letter id", 400));
    const { letterId } = matchedData(req);
    const id = parseInt(letterId);
    const found = await adminQueries.getNewsLetter(id);
    if (!found.ok || !found.data)
      return res.status(404).json({ message: "Newsletter not found" });
    if (!found.data.letter.draft)
      return res
        .status(405)
        .json({ message: "Sent newsletters can't be deleted" });
    try {
      await prisma.newsLetter.delete({ where: { id } });
      return res.status(200).json({ message: "Draft deleted" });
    } catch {
      return next(new AppError("Unable to delete the draft", 500));
    }
  },
];

export default {
  signUp,
  unsubscribe,
  createNewsLetter,
  getNewsLetter,
  updateNewsLetter,
  getAllNewsletters,
  deleteNewsLetter,
};
