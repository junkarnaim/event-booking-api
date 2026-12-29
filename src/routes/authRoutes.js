
import express from "express";
import rateLimit from "express-rate-limit";

import {
  register,
  login,
  registerOrganizer,
  getMe,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Limit password reset requests to protect against abuse.
const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again in 15 minutes.",
  },
});

// Existing authentication routes
router.post("/register", register);
router.post("/login", login);
router.post("/register-organizer", registerOrganizer);

// Password reset routes
router.post("/forgot-password", passwordResetLimiter, forgotPassword);
router.post("/reset-password/:token", passwordResetLimiter, resetPassword);

// Authenticated user profile
router.get("/me", protect, getMe);

export default router;
