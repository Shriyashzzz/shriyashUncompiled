import { Router } from "express";
import passport from "passport";
import { deleteCommentAdmin } from "../adminControllers/auth/adminCommentController.js";
import checkIfUserAdmin from "../middlewares/checkAdmin.js";

const commentAdminRouter = Router({ mergeParams: true });

// passport sets req.user, checkIfUserAdmin needs it
commentAdminRouter.delete(
  "/:commentId",
  passport.authenticate("jwt", { session: false }),
  checkIfUserAdmin,
  deleteCommentAdmin,
);

export default commentAdminRouter;
