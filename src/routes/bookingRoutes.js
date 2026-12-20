
import express from "express";
import {
  createBooking,
  getMyBookings,
} from "../controllers/bookingController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only authenticated customers can book tickets
router.post("/", protect, authorize("customer"), createBooking);

// Only authenticated customers can view their bookings
router.get("/my-bookings", protect, authorize("customer"), getMyBookings);

export default router;


