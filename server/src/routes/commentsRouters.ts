import { Router } from "express";
import {
  deleteComment,
  newCommentController,
} from "../controllers/commentController.js";
import passport from "passport";
import optionalAuth from "../middlewares/optionalAuth.js";
import { guestLimit } from "../middlewares/guestLimit.js";

const commentRouter = Router({ mergeParams: true });

commentRouter.post(
  "/newComment/:postId",
  optionalAuth,
  guestLimit("comments", 5, 10 * 60_000),
  newCommentController,
);

commentRouter.delete(
  "/:postId/:commentId",
  passport.authenticate("jwt", { session: false }),
  deleteComment,
);

export default commentRouter;
