import { Router } from "express";
import { protectRoute } from "../middlewares/Auth.middleware.js";
import {
  createProblem,
  listMyProblems,
  listAddressProblems,
  getProblemById,
  voteProblem,
} from "../controllers/problemController.js";
import { addAction, listActions } from "../controllers/actionLogController.js";
import { requireRole } from "../middlewares/Auth.middleware.js";

const router = Router();

router.post("/", protectRoute, createProblem);
router.get("/mine", protectRoute, listMyProblems);
router.get("/address", protectRoute, listAddressProblems);
router.get("/:id", protectRoute, getProblemById);
router.patch("/:id/vote", protectRoute, voteProblem);
router.get("/:id/actions", protectRoute, listActions);
router.post(
  "/:id/actions",
  protectRoute,
  requireRole(["authority"]),
  addAction
);

export default router;
