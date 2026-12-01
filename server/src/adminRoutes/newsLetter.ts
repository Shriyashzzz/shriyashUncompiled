import { Router } from "express";
import newsLetterController from "../adminControllers/newsLetterController.js";
import passport from "passport";
import checkIfUserAdmin from "../middlewares/checkAdmin.js";

const newsLetterRouter = Router({ mergeParams: true });

// public: readers subscribe and unsubscribe
newsLetterRouter.post("/signup", newsLetterController.signUp);
newsLetterRouter.all("/unsubscribe", newsLetterController.unsubscribe);

// admin only
const adminOnly = [
  passport.authenticate("jwt", { session: false }),
  checkIfUserAdmin,
];

newsLetterRouter.post(
  "/create",
  ...adminOnly,
  newsLetterController.createNewsLetter,
);
newsLetterRouter.get(
  "/get/:letterId",
  ...adminOnly,
  newsLetterController.getNewsLetter,
);
newsLetterRouter.patch(
  "/patch/:letterId",
  ...adminOnly,
  newsLetterController.updateNewsLetter,
);
newsLetterRouter.get(
  "/getall",
  ...adminOnly,
  newsLetterController.getAllNewsletters,
);
newsLetterRouter.delete(
  "/delete/:letterId",
  ...adminOnly,
  newsLetterController.deleteNewsLetter,
);

export default newsLetterRouter;
