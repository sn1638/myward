import Problem from "../models/Problem.js";
import User from "../models/User.js";
import { getMatchingAddressIds } from "../utils/addressMatch.js";

export const createProblem = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    if (!user.isVerified)
      return res.status(403).json({ message: "Account not verified" });

    const { title, description, category, media } = req.body || {};

    if (!title || !title.trim())
      return res.status(400).json({ message: "Title is required" });
    if (!description || !description.trim())
      return res.status(400).json({ message: "Description is required" });
    if (!category)
      return res.status(400).json({ message: "Category is required" });

    const addressId =
      Array.isArray(user.address) && user.address.length
        ? user.address[0]
        : null;
    if (!addressId)
      return res.status(400).json({ message: "User address not found" });

    const problem = await Problem.create({
      title: title.trim(),
      description: description.trim(),
      category,
      media: Array.isArray(media) ? media : [],
      status: "initial",
      postedBy: user._id,
      address: addressId,
    });

    // Track in user's problemsPosted
    await User.updateOne(
      { _id: user._id },
      { $addToSet: { problemsPosted: problem._id } }
    );

    return res.status(201).json({ message: "Problem reported", problem });
  } catch (err) {
    console.error("createProblem error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listMyProblems = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });

    const problems = await Problem.find({ postedBy: user._id })
      .sort({ createdAt: -1 })
      .select("title status createdAt");

    return res.json({ problems });
  } catch (err) {
    console.error("listMyProblems error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listAddressProblems = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addressId =
      Array.isArray(user.address) && user.address.length
        ? user.address[0]
        : null;
    if (!addressId)
      return res.status(400).json({ message: "User address not found" });

    const addrIds = await getMatchingAddressIds(addressId);
    if (!addrIds.length)
      return res.status(404).json({ message: "Matching addresses not found" });

    const problems = await Problem.find({ address: { $in: addrIds } })
      .sort({ createdAt: -1 })
      .select("title status createdAt postedBy category")
      .populate({ path: "postedBy", select: "name" });

    return res.json({ problems });
  } catch (err) {
    console.error("listAddressProblems error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const getProblemById = async (req, res) => {
  try {
    const user = req.user;
    const { id } = req.params;
    const problem = await Problem.findById(id)
      .populate({ path: "postedBy", select: "name _id" })
      .populate({ path: "address" })
      .select(
        "title description category media status postedBy address votes voters createdAt"
      );
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    const currentUserVote = user
      ? problem.voters.find((v) => String(v.userId) === String(user._id))
          ?.type || null
      : null;

    return res.json({
      problem,
      meta: {
        upvotes: problem.votes?.upvotes || 0,
        downvotes: problem.votes?.downvotes || 0,
        score: (problem.votes?.upvotes || 0) - (problem.votes?.downvotes || 0),
        currentUserVote,
      },
    });
  } catch (err) {
    console.error("getProblemById error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const voteProblem = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { id } = req.params;
    const { type } = req.body || {};
    if (!["up", "down"].includes(type)) {
      return res.status(400).json({ message: "Invalid vote type" });
    }

    const problem = await Problem.findById(id).select("voters votes");
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    const voters = problem.voters || [];
    const votes = problem.votes || { upvotes: 0, downvotes: 0 };

    const idx = voters.findIndex((v) => String(v.userId) === String(user._id));
    const prev = idx >= 0 ? voters[idx].type : null;

    // Remove previous effect
    if (prev === "up") votes.upvotes = Math.max(0, (votes.upvotes || 0) - 1);
    if (prev === "down")
      votes.downvotes = Math.max(0, (votes.downvotes || 0) - 1);

    if (prev === type) {
      // Toggle off
      if (idx >= 0) voters.splice(idx, 1);
    } else {
      // Apply new vote
      if (idx >= 0) {
        voters[idx].type = type;
      } else {
        voters.push({ userId: user._id, type });
      }
      if (type === "up") votes.upvotes = (votes.upvotes || 0) + 1;
      if (type === "down") votes.downvotes = (votes.downvotes || 0) + 1;
    }

    problem.voters = voters;
    problem.votes = votes;
    await problem.save();

    return res.json({
      message: "Vote updated",
      meta: {
        upvotes: votes.upvotes || 0,
        downvotes: votes.downvotes || 0,
        score: (votes.upvotes || 0) - (votes.downvotes || 0),
        currentUserVote: prev === type ? null : type,
      },
    });
  } catch (err) {
    console.error("voteProblem error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
