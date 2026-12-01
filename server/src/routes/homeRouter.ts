import { Router } from "express";
import {
  clientHomePageController,
  siteStatsController,
} from "../controllers/clientHomePageController.js";
import { getAbout } from "../controllers/aboutController.js";
import { rssController } from "../controllers/rssController.js";

const homeRouter = Router();

homeRouter.get("/", clientHomePageController);
homeRouter.get("/stats", siteStatsController);
homeRouter.get("/about", getAbout);
homeRouter.get("/rss.xml", rssController);

export default homeRouter;
