import { User, Problem } from "../models/index.js";

export async function getAnalytics(_req, res, next) {
  try {
    const [totalUsers, totalAuthorities, totalProblems] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "authority" }),
      Problem.countDocuments({}),
    ]);
    res.json({ totalUsers, totalAuthorities, totalProblems });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(_req, res, next) {
  try {
    const users = await User.find({ role: "user" })
      .select("name email phone role isVerified verificationStatus")
      .lean();
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

export async function listAuthorities(_req, res, next) {
  try {
    const authorities = await User.find({ role: "authority" })
      .select("name email phone role isVerified designation")
      .lean();
    res.json({ authorities });
  } catch (err) {
    next(err);
  }
}

export async function listProblems(_req, res, next) {
  try {
    const problems = await Problem.find({})
      .select("title status category createdAt postedBy address")
      .populate({ path: "postedBy", select: "name" })
      .populate({ path: "address", select: "wardNumber village city state" })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ problems });
  } catch (err) {
    next(err);
  }
}

export async function getUserById(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findById(id)
      .populate("address")
      .populate({ path: "problemsPosted", select: "title status" })
      .lean();
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function verifyUser(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.isVerified)
      return res.status(400).json({ message: "User already verified" });
    user.isVerified = true;
    user.verificationStatus = "approved";
    await user.save();
    res.json({ message: "User verified", user });
  } catch (err) {
    next(err);
  }
}

export async function rejectUser(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.verificationStatus === "rejected") {
      return res.status(400).json({ message: "User already rejected" });
    }
    user.isVerified = false; // ensure boolean stays false
    user.verificationStatus = "rejected";
    await user.save();
    res.json({ message: "User rejected", user });
  } catch (err) {
    next(err);
  }
}
