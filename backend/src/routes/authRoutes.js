import { Router } from "express";
import {
  register,
  login,
  logout,
  updateOnboarding,
} from "../controllers/authController.js";
import { protectRoute, requireRole } from "../middlewares/Auth.middleware.js";

const AuthRoute = Router();

AuthRoute.post("/register", register);
AuthRoute.post("/login", login);
AuthRoute.post("/logout", logout);

// get user
AuthRoute.get("/user", protectRoute, (req, res) => {
  res.json({ user: req.user });
});

// patch onboarding details
AuthRoute.patch("/onboarding", protectRoute, updateOnboarding);

export default AuthRoute;
