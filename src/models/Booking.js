import mongoose from "mongoose";
import crypto from "crypto";

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      unique: true,
      default: () => `EVT-${crypto.randomUUID()}`,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },

    numberOfTickets: {
      type: Number,
      required: true,
      min: 1,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["confirmed", "cancelled"],
      default: "confirmed",
    },
  },
  {
    timestamps: true,
  }
);

// Customer booking history
bookingSchema.index({ customer: 1, createdAt: -1 });

// Event booking lookup
bookingSchema.index({ event: 1, status: 1 });

// Prevent duplicate booking records for the same event/customer pair
// only if the assignment requires one booking per customer per event.
// We are NOT adding that restriction because customers may book separately.

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;