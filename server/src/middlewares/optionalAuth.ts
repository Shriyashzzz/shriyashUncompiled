import type { NextFunction, Request, Response } from "express";
import passport from "passport";
import config from "../config/config.js";
import { clearCookie } from "../ultility/cookie.js";

// like passport.authenticate("jwt"), but lets the request through without a user,
// so routes can serve both signed-in readers and guests.
// a login cookie that no longer works (expired, bad signature) is not quietly
// turned into a guest: the reader still thinks they're signed in, so answer 401
// and clear the cookie, and the client switches them to guest mode
const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate(
    "jwt",
    { session: false },
    (err: unknown, user: Express.User | false) => {
      if (err) return next(err);
      if (user) {
        req.user = user;
        return next();
      }
      if (req.cookies?.auth_token) {
        clearCookie(res, "auth_token", {
          httpOnly: true,
          secure: config.nodeEnv !== "DEV",
          path: "/",
        });
        return res
          .status(401)
          .json({
            message:
              "Your login expired. Log in again, or carry on as a guest.",
          });
      }
      next();
    },
  )(req, res, next);
};

export default optionalAuth;
