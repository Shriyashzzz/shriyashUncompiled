import { Router } from "express";
import {
  checkIfLoved,
  getPost,
  loveUnlovePost,
} from "../controllers/postController.js";
import passport from "passport";
import optionalAuth from "../middlewares/optionalAuth.js";
import { guestLimit } from "../middlewares/guestLimit.js";
import { guestKeyValidator } from "../ultility/guest.js";

const postRouter = Router({ mergeParams: true });

postRouter.get("/:postId", getPost);
postRouter.post(
  "/:postId/love",
  optionalAuth,
  guestLimit("loves", 30, 10 * 60_000),
  guestKeyValidator,
  loveUnlovePost,
);

postRouter.get(
  "/checklove/:postId",
  passport.authenticate("jwt", { session: false }),
  checkIfLoved,
);

export default postRouter;
