
import express from "express";

import {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getMyEvents,
} from "../controllers/eventController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getEvents);

// Organizer routes
router.get(
  "/my-events",
  protect,
  authorize("organizer"),
  getMyEvents
);

router.post("/", protect, authorize("organizer"), createEvent);
router.patch("/:id", protect, authorize("organizer"), updateEvent);
router.delete("/:id", protect, authorize("organizer"), deleteEvent);

// Public single-event route
router.get("/:id", getEventById);

export default router;
