import ActionLog, { allowedActions } from "../models/ActionLog.js";
import Problem from "../models/Problem.js";

// Map certain action types to problem status transitions
const actionStatusMap = {
  issue_acknowledged: "acknowledged",
  work_started: "in_progress",
  issue_resolved: "resolved",
};

export const addAction = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    if (user.role !== "authority")
      return res.status(403).json({ message: "Forbidden" });

    const { id: problemId } = req.params;
    const { actionType, actionDescription } = req.body || {};

    if (!problemId)
      return res.status(400).json({ message: "Problem id required" });
    if (!actionType || !allowedActions.includes(actionType))
      return res.status(400).json({ message: "Invalid or missing actionType" });
    if (!actionDescription || !String(actionDescription).trim())
      return res.status(400).json({ message: "actionDescription required" });

    const problem = await Problem.findById(problemId).select("status");
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    const newStatus = actionStatusMap[actionType] || problem.status;
    if (newStatus !== problem.status) {
      problem.status = newStatus;
      await problem.save();
    }

    const log = await ActionLog.create({
      problemId,
      updatedBy: user._id,
      actionType,
      actionDescription: String(actionDescription).trim(),
      problemStatus: problem.status,
    });

    return res.status(201).json({ message: "Action recorded", action: log });
  } catch (err) {
    console.error("addAction error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listActions = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const { id: problemId } = req.params;
    if (!problemId)
      return res.status(400).json({ message: "Problem id required" });

    const actions = await ActionLog.find({ problemId })
      .sort({ timestamp: 1 })
      .populate({ path: "updatedBy", select: "name designation role" })
      .select(
        "actionType actionDescription problemStatus timestamp updatedBy problemId"
      );

    return res.json({ actions });
  } catch (err) {
    console.error("listActions error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
