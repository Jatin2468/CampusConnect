import User from "../models/user.model.js";
import jwt from "jsonwebtoken";
import { Redis } from "../lib/redis.js";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import {
  generateTokens,
  setCookies,
  storeRefreshToken,
} from "../utils/user.utils.js";
import cloudinary from "../lib/cloudinary.js";
import { sendSubscribedEmail } from "../utils/event.utils.js";

dotenv.config();

/* ================= VALID DEPARTMENTS ================= */

const VALID_DEPARTMENTS = [
  "CSE",
  "Design",
  "Mechanical",
  "Civil",
  "Electrical",
  "AI & Data Science",
  "Business Administration",
  "Commerce",
  "Management",
  "Architecture",
];

/* ================= HELPER ================= */

const normalizeDepartment = (dept) => {
  if (!dept) return "";
  return dept.trim();
};

/* ================= SIGNUP ================= */

export const signUpUser = async (req, res) => {
  try {

    const data = { ...req.body };

    data.department = normalizeDepartment(data.department);

    if (!VALID_DEPARTMENTS.includes(data.department)) {
      return res.status(400).json({
        success: false,
        message: "Invalid department!",
      });
    }

    const existingUser = await User.findOne({
      email: data.email,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    /* ADMIN SECRET CHECK */

    if (data.role === "admin") {

      if (
        !data.secret ||
        data.secret !== process.env.ADMIN_SECRET_KEY
      ) {
        return res.status(403).json({
          success: false,
          message: "Invalid admin secret key",
        });
      }

    }

    /* PROFILE IMAGE */

    if (data.profileImage) {

      const uploadResult =
        await cloudinary.uploader.upload(
          data.profileImage,
          {
            folder: "profile_images",
            format: "webp",
          }
        );

      data.profileImageUrl =
        uploadResult.secure_url;

      delete data.profileImage;

    }

    const newUser =
      await User.create(data);

    const { accessToken, refreshToken } =
      generateTokens(newUser._id);

    await storeRefreshToken(
      refreshToken,
      newUser._id
    );

    setCookies(
      accessToken,
      refreshToken,
      res
    );

    return res.status(201).json({

      success: true,

      message:
        "User created successfully",

      user: {
        ...newUser._doc,
        password: undefined,
      },

    });

  }
  catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

/* ================= LOGIN ================= */

export const loginUser =
  async (req, res) => {

  try {

    const { email, password } =
      req.body;

    const user =
      await User.findOne({
        email,
      });

    if (!user) {

      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });

    }

    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {

      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });

    }

    const { accessToken, refreshToken } =
      generateTokens(user._id);

    await storeRefreshToken(
      refreshToken,
      user._id
    );

    setCookies(
      accessToken,
      refreshToken,
      res
    );

    res.json({

      success: true,

      message:
        "Login successful",

      user: {
        ...user._doc,
        password: undefined,
      },

    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

/* ================= GET PROFILE ================= */

export const getUserProfile = async (req, res) => {
  try {

    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("adminAtClubs")
      .populate("events")
      .populate("attendedEvents")
      .populate("followingClubs");

    res.json({
      success: true,
      user,
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

/* ================= UPDATE PROFILE ================= */

export const updateProfile =
  async (req, res) => {

  try {

    const data = { ...req.body };

    if (data.department) {

      data.department =
        normalizeDepartment(data.department);

      if (
        !VALID_DEPARTMENTS.includes(
          data.department
        )
      ) {

        return res.status(400).json({
          success: false,
          message: "Invalid department",
        });

      }

    }

    if (data.profileImage) {

      const uploadResult =
        await cloudinary.uploader.upload(
          data.profileImage,
          {
            folder: "profile_images",
          }
        );

      data.profileImageUrl =
        uploadResult.secure_url;

      delete data.profileImage;

    }

    const updatedUser =
      await User.findByIdAndUpdate(

        req.user.id,

        data,

        {
          new: true,
        }

      ).select("-password");

    res.json({

      success: true,

      message:
        "Profile updated successfully",

      user: updatedUser,

    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

/* ================= LOGOUT ================= */

export const logoutUser =
  async (req, res) => {

  try {

    res.clearCookie("access_token");

    res.clearCookie("refresh_token");

    res.json({

      success: true,

      message:
        "Logged out successfully",

    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

/* ================= REFRESH TOKEN ================= */
/* ⭐ THIS WAS MISSING — FIXES YOUR ERROR ⭐ */

export const refreshTokens =
  async (req, res) => {

  try {

    const refresh_token =
      req.cookies.refresh_token;

    if (!refresh_token) {

      return res.status(401).json({
        success: false,
        message: "Refresh token missing",
      });

    }

    const decoded =
      jwt.verify(
        refresh_token,
        process.env.REFRESH_TOKEN_SECRET
      );

    const {
      accessToken,
      refreshToken
    } =
      generateTokens(decoded.userId);

    setCookies(
      accessToken,
      refreshToken,
      res
    );

    res.json({
      success: true,
    });

  }
  catch (error) {

    res.status(401).json({
      success: false,
      message: "Invalid refresh token",
    });

  }

};

/* ================= GET USERS ================= */

export const getUsers =
  async (req, res) => {

  try {

    const users =
      await User.find()
      .select("-password");

    res.json({

      success: true,

      users,

    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

/* ================= SUBSCRIBE EMAIL ================= */

export const subscribeEmail = async (req, res) => {
  try {

    const user =
      await User.findByIdAndUpdate(
        req.user.id,
        { isSubscribed: true },
        { new: true }
      );

    await sendSubscribedEmail(user.email);

    res.json({
      success: true,
      message: "Subscribed successfully",
      user,
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};


/* ================= UNSUBSCRIBE EMAIL ================= */

export const unsubscribeEmail = async (req, res) => {
  try {

    const user =
      await User.findByIdAndUpdate(
        req.user.id,
        { isSubscribed: false },
        { new: true }
      );

    res.json({
      success: true,
      message: "Unsubscribed successfully",
      user,
    });

  }
  catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};