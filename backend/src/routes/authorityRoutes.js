import { Router } from "express";
import { protectRoute } from "../middlewares/Auth.middleware.js";
import {
  getAnalytics,
  listUsers,
  listMembers,
  listProblems,
} from "../controllers/authorityController.js";

const router = Router();

// All routes require authenticated authority; middleware already checks user from token
router.get("/analytics", protectRoute, getAnalytics);
router.get("/users", protectRoute, listUsers);
router.get("/members", protectRoute, listMembers);
router.get("/problems", protectRoute, listProblems);

export default router;
