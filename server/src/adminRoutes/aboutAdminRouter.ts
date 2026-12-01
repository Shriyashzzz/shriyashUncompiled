import { Router } from "express";
import passport from "passport";
import checkIfUserAdmin from "../middlewares/checkAdmin.js";
import { updateAbout } from "../controllers/aboutController.js";

const aboutAdminRouter = Router();

aboutAdminRouter.put(
  "/",
  passport.authenticate("jwt", { session: false }),
  checkIfUserAdmin,
  updateAbout,
);

export default aboutAdminRouter;
