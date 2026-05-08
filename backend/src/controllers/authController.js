import { User } from "../models/index.js";
import jwt from "jsonwebtoken";
import Address from "../models/Adress.js";
import bcrypt from "bcryptjs";

// Simple helper to normalize and validate input
const normalize = (s) => (typeof s === "string" ? s.trim() : "");

export async function register(req, res, next) {
  try {
    const name = normalize(req.body.fullname || req.body.name);
    const email = normalize(req.body.email).toLowerCase();
    const phone = normalize(req.body.phone);
    const password = req.body.password;

    // Basic presence
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate formats aligned with schema
    const emailRe =
      /^(?:[a-zA-Z0-9_'^&+\-])+(?:\.(?:[a-zA-Z0-9_'^&+\-])+)*@(?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}$/;
    const phoneRe = /^[6-9]\d{9}$/;

    if (!emailRe.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    if (!phoneRe.test(phone)) {
      return res.status(400).json({ message: "Invalid phone format" });
    }
    if (typeof password !== "string" || password.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters" });
    }

    // Duplicate checks
    const [existingEmail, existingPhone] = await Promise.all([
      User.findOne({ email }).lean(),
      User.findOne({ phone }).lean(),
    ]);
    if (existingEmail) {
      return res.status(409).json({ message: "Email already in use" });
    }
    if (existingPhone) {
      return res.status(409).json({ message: "Phone already in use" });
    }

    // Create minimal user; pre-save hook hashes the password
    const user = await User.create({ name, email, phone, password });

    // create a JWT and send in response
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
    });
    res.cookie("jwt", token, {
      secure: process.env.NODE_ENV === "production", // only send cookie over HTTPS in production
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 201 Created, suggest redirect to Aadhaar flow
    res.status(201).json({
      message: "Registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "There was Problem during Registration" });
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const emailRaw = normalize(req.body.email);
    const password = req.body.password;

    if (!emailRaw || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const email = emailRaw.toLowerCase();
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
    });
    res.cookie("jwt", token, {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const safeUser = await User.findById(user._id).select("-password");
    return res
      .status(200)
      .json({ message: "Logged in successfully", user: safeUser });
  } catch (err) {
    next(err);
  }
}

// POST /auth/logout
export async function logout(req, res, _next) {
  try {
    res.clearCookie("jwt", {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return res.status(200).json({ message: "Logged out successfully" });
  } catch (e) {
    return res.status(200).json({ message: "Logged out" });
  }
}

// PATCH /auth/onboarding
// Updates user profile with Aadhaar-related onboarding payload
export async function updateOnboarding(req, res, next) {
  try {
    const userId = req.user?._id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const {
      basic = {},
      address = {},
      aadhaar = {},
      aadhaarPhotos = {},
      profilePictureUrl,
    } = req.body || {};

    // Build $set fields
    const setFields = {};
    if (typeof basic.fullName === "string" && basic.fullName.trim())
      setFields.name = basic.fullName.trim();
    if (typeof basic.email === "string" && basic.email.trim())
      setFields.email = basic.email.trim().toLowerCase();
    if (typeof basic.phone === "string" && basic.phone.trim())
      setFields.phone = basic.phone.trim();

    if (typeof aadhaar.number === "string" && aadhaar.number.trim()) {
      setFields.aadhaarNumber = aadhaar.number.replace(/\s/g, "");
    }

    const photos = [];
    if (aadhaarPhotos.frontUrl) photos.push(aadhaarPhotos.frontUrl);
    if (aadhaarPhotos.backUrl) photos.push(aadhaarPhotos.backUrl);
    if (photos.length) setFields.aadhaarPhotos = photos;

    // Optional profile picture URL
    if (typeof profilePictureUrl === "string" && profilePictureUrl.trim()) {
      setFields.profilePicture = profilePictureUrl.trim();
    }

    // Mark onboarding state
    setFields.isOnBoarded = true;
    setFields.verificationStatus = "pending";

    // Create Address doc if provided
    let addressId = null;
    const hasAddress = [
      "ward",
      "town",
      "district",
      "state",
      "pincode",
      "country",
    ].some((k) => typeof address[k] === "string" && address[k].trim());
    if (hasAddress) {
      const addr = await Address.create({
        wardNumber: address.ward || "",
        village: address.town || "",
        city: address.district || "",
        state: address.state || "",
        country: address.country || "India",
        pincode: address.pincode || "",
      });
      addressId = addr._id;
    }

    const updateDoc = {};
    if (Object.keys(setFields).length) updateDoc.$set = setFields;
    if (addressId) updateDoc.$addToSet = { address: addressId };

    const updated = await User.findByIdAndUpdate(userId, updateDoc, {
      new: true,
    }).select("-password");
    if (!updated) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "successfully onboarded", user: updated });
  } catch (err) {
    console.error("updateOnboarding error", err);
    next(err);
  }
}
