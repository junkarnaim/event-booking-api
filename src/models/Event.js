
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Event description is required"],
      maxlength: 2000,
    },

    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },

    date: {
      type: Date,
      required: [true, "Event date is required"],
    },

    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    totalSeats: {
      type: Number,
      required: true,
      min: 1,
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 0,
    },

    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "published", "cancelled", "completed"],
      default: "draft",
    },
  },
  {
    timestamps: true,
  }
);

// Useful for browsing published events by date
eventSchema.index({ status: 1, date: 1 });

// Useful for finding events created by an organizer
eventSchema.index({ organizer: 1, createdAt: -1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
