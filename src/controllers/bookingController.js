
import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { sendBookingConfirmation } from "../services/emailService.js";
import { enqueueEmailJob } from "../services/emailQueue.js";

// Customer books tickets with atomic seat reservation
export const createBooking = async (req, res) => {
  try {
    const { eventId, numberOfTickets } = req.body;

    // Validate event ID
    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    // Validate ticket quantity
    if (
      !Number.isInteger(numberOfTickets) ||
      numberOfTickets < 1 ||
      numberOfTickets > 10
    ) {
      return res.status(400).json({
        success: false,
        message: "You can book between 1 and 10 tickets.",
      });
    }

    // Atomically reserve seats
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: "published",
        date: { $gt: new Date() },
        availableSeats: { $gte: numberOfTickets },
      },
      {
        $inc: { availableSeats: -numberOfTickets },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!event) {
      return res.status(409).json({
        success: false,
        message:
          "Event is unavailable, has ended, or does not have enough seats.",
      });
    }

    try {
      // Create booking
      const booking = await Booking.create({
        customer: req.user._id,
        event: event._id,
        numberOfTickets,
        totalAmount: event.ticketPrice * numberOfTickets,
      });

      // Queue confirmation email in the background
      enqueueEmailJob("booking-confirmation", () =>
        sendBookingConfirmation({
          to: req.user.email,
          customerName: req.user.name,
          event,
          booking,
        })
      );

      // Return response without waiting for email delivery
      return res.status(201).json({
        success: true,
        message: "Booking confirmed successfully.",
        booking: {
          id: booking._id,
          bookingReference: booking.bookingReference,
          event: event.title,
          numberOfTickets: booking.numberOfTickets,
          totalAmount: booking.totalAmount,
          status: booking.status,
        },
      });
    } catch (bookingError) {
      // Restore seats if booking creation fails
      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: numberOfTickets } }
      );

      throw bookingError;
    }
  } catch (error) {
    console.error("Create booking error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to complete booking.",
    });
  }
};

// Get booking history for the logged-in customer
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    })
      .populate("event", "title date location ticketPrice")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalBookings: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get bookings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve bookings.",
    });
  }
};
