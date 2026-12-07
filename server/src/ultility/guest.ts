import { body } from "express-validator";

// guest identity for comments and loves. only checked when nobody is signed in
const whenGuest = (_: unknown, { req }: { req: unknown }) =>
  !(req as { user?: unknown }).user;

const guestEmailValidator = body("guestEmail")
  .if(whenGuest)
  .trim()
  .toLowerCase()
  .isEmail()
  .withMessage("Please enter a valid email")
  .isLength({ max: 254 });

// random id a browser makes for itself so guests can love a post without
// giving any details. one love per id per post
export const guestKeyValidator = body("guestKey")
  .if(whenGuest)
  .isString()
  .matches(/^[A-Za-z0-9-]{16,64}$/)
  .withMessage("Missing guest key");

export const guestCommentValidators = [
  body("guestName")
    .if(whenGuest)
    .trim()
    .notEmpty()
    .withMessage("Please enter your name")
    .isLength({ max: 40 })
    .withMessage("Name is too long (max 40 characters)"),
  guestEmailValidator,
  body("guestWebsite")
    .if(whenGuest)
    .optional({ values: "falsy" })
    .trim()
    .customSanitizer((v: string) => (/^https?:\/\//i.test(v) ? v : `https://${v}`))
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("That website doesn't look like a link")
    .isLength({ max: 200 }),
  // hidden field real people never fill in
  body("company")
    .optional()
    .custom((v) => !v)
    .withMessage("Spam check failed"),
];
