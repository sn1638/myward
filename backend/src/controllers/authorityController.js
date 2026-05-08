import User from "../models/User.js";
import Problem from "../models/Problem.js";
import { getMatchingAddressIds } from "../utils/addressMatch.js";

// All queries are scoped to the first address on the logged-in authority
const getAuthorityAddressId = (user) => {
  return Array.isArray(user.address) && user.address.length
    ? user.address[0]
    : null;
};

export const getAnalytics = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addressId = getAuthorityAddressId(user);
    if (!addressId)
      return res.status(400).json({ message: "Authority address not found" });

    const addrIds = await getMatchingAddressIds(addressId);
    const [usersCount, authoritiesCount, problemsCount] = await Promise.all([
      User.countDocuments({ address: { $in: addrIds }, role: "user" }),
      // Include the logged-in authority in the count
      User.countDocuments({ address: { $in: addrIds }, role: "authority" }),
      Problem.countDocuments({ address: { $in: addrIds } }),
    ]);

    return res.json({ usersCount, authoritiesCount, problemsCount });
  } catch (err) {
    console.error("getAnalytics error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listUsers = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addressId = getAuthorityAddressId(user);
    if (!addressId)
      return res.status(400).json({ message: "Authority address not found" });

    const addrIds = await getMatchingAddressIds(addressId);
    const users = await User.find({ address: { $in: addrIds }, role: "user" })
      .select("name email phone isVerified createdAt")
      .sort({ createdAt: -1 });

    return res.json({ users });
  } catch (err) {
    console.error("listUsers error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listMembers = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addressId = getAuthorityAddressId(user);
    if (!addressId)
      return res.status(400).json({ message: "Authority address not found" });

    const addrIds = await getMatchingAddressIds(addressId);
    const members = await User.find({
      address: { $in: addrIds },
      role: "authority",
      _id: { $ne: user._id },
    })
      .select("name email phone createdAt")
      .sort({ createdAt: -1 });

    return res.json({ members });
  } catch (err) {
    console.error("listMembers error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

export const listProblems = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    const addressId = getAuthorityAddressId(user);
    if (!addressId)
      return res.status(400).json({ message: "Authority address not found" });

    const addrIds = await getMatchingAddressIds(addressId);
    const problems = await Problem.find({ address: { $in: addrIds } })
      .select("title status category createdAt postedBy")
      .populate({ path: "postedBy", select: "name" })
      .sort({ createdAt: -1 });

    return res.json({ problems });
  } catch (err) {
    console.error("listProblems error", err);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
