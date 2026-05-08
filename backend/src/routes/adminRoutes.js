import { Router } from "express";
import { protectRoute, requireRole } from "../middlewares/Auth.middleware.js";
import {
  getAnalytics,
  listUsers,
  listAuthorities,
  listProblems,
  getUserById,
  verifyUser,
  rejectUser,
} from "../controllers/adminController.js";

const router = Router();

router.use(protectRoute, requireRole(["admin"]));

router.get("/analytics", getAnalytics);
router.get("/users", listUsers);
router.get("/users/:id", getUserById);
router.patch("/users/:id/verify", verifyUser);
router.patch("/users/:id/reject", rejectUser);
router.get("/authorities", listAuthorities);
router.get("/authorities/:id", getUserById);
router.get("/problems", listProblems);

export default router;
