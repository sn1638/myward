import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req?.cookies?.jwt;

    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized - No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    if (!decoded) {
      return res.status(401).json({ message: "Unauthorized - Invalid token" });
    }

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Unauthorized - User not found" });
    }

    req.user = user;

    console.log("User: ", user);

    next();
  } catch (error) {
    console.log("Error in protectRoute middleware", error);

    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const requireRole =
  (roles = []) =>
  (req, res, next) => {
    try {
      const role = req.user?.role;
      if (!role || (roles.length && !roles.includes(role))) {
        return res.status(403).json({ message: "Forbidden" });
      }
      next();
    } catch (e) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  };
