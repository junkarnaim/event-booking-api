
import express from "express";
import {
  register,
  login,
  registerOrganizer,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/register-organizer", registerOrganizer);

// Authenticated user profile
router.get("/me", protect, getMe);

export default router;
