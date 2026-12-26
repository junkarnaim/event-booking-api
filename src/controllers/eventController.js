
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { sendEventUpdateNotification } from "../services/emailService.js";
import { enqueueEmailJob } from "../services/emailQueue.js";

// @desc    Create a new event
// @route   POST /api/events
// @access  Organizer only
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      date,
      ticketPrice,
      totalSeats,
    } = req.body;

    if (
      !title ||
      !description ||
      !location ||
      !date ||
      ticketPrice === undefined ||
      totalSeats === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required event fields.",
      });
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid event date.",
      });
    }

    if (eventDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Event date must be in the future.",
      });
    }

    if (
      typeof ticketPrice !== "number" ||
      !Number.isFinite(ticketPrice) ||
      ticketPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Ticket price must be a valid non-negative number.",
      });
    }

    if (!Number.isInteger(totalSeats) || totalSeats < 1) {
      return res.status(400).json({
        success: false,
        message: "Total seats must be a positive integer.",
      });
    }

    const event = await Event.create({
      title,
      description,
      location,
      date: eventDate,
      ticketPrice,
      totalSeats,
      availableSeats: totalSeats,
      organizer: req.user._id,
      // Status defaults to draft in the Event model.
    });

    return res.status(201).json({
      success: true,
      message: "Event created successfully.",
      event,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create event error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating event.",
    });
  }
};

// @desc    Get all published events
// @route   GET /api/events
// @access  Public
export const getEvents = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const filter = {
      status: "published",
      date: { $gt: new Date() },
    };

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate("organizer", "name")
        .sort({ date: 1 })
        .skip(skip)
        .limit(limit),

      Event.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      page,
      totalPages: Math.ceil(total / limit),
      totalEvents: total,
      events,
    });
  } catch (error) {
    console.error("Get events error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch events.",
    });
  }
};

// @desc    Get one published event
// @route   GET /api/events/:id
// @access  Public
export const getEventById = async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findOne({
      _id: req.params.id,
      status: "published",
      date: { $gt: new Date() },
    }).populate("organizer", "name");

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found.",
      });
    }

    return res.status(200).json({
      success: true,
      event,
    });
  } catch (error) {
    console.error("Get event error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not fetch event.",
    });
  }
};

// @desc    Get events created by the logged-in organizer
// @route   GET /api/events/my-events
// @access  Organizer only
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organizer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalEvents: events.length,
      events,
    });
  } catch (error) {
    console.error("Get organizer events error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not fetch your events.",
    });
  }
};

// @desc    Update, publish or unpublish an event
// @route   PATCH /api/events/:id
// @access  Organizer owner only
export const updateEvent = async (req, res) => {
  try {
    // Validate event ID
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    // Verify event ownership
    const event = await Event.findOne({
      _id: req.params.id,
      organizer: req.user._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Event not found or you are not its organizer.",
      });
    }

    // Allowed update fields
    const allowedFields = [
      "title",
      "description",
      "location",
      "date",
      "ticketPrice",
      "totalSeats",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided.",
      });
    }

    // Validate status
    const allowedStatuses = [
      "draft",
      "published",
      "cancelled",
      "completed",
    ];

    if (
      updates.status !== undefined &&
      !allowedStatuses.includes(updates.status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid event status.",
      });
    }

    // Validate event date
    if (updates.date !== undefined) {
      updates.date = new Date(updates.date);

      if (
        Number.isNaN(updates.date.getTime()) ||
        updates.date <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Event date must be in the future.",
        });
      }
    }

    // Do not allow publishing past events
    if (updates.status === "published") {
      const publishDate = updates.date ?? event.date;

      if (new Date(publishDate) <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Past events cannot be published.",
        });
      }
    }

    // Validate ticket price
    if (
      updates.ticketPrice !== undefined &&
      (
        typeof updates.ticketPrice !== "number" ||
        !Number.isFinite(updates.ticketPrice) ||
        updates.ticketPrice < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid ticket price.",
      });
    }

    // Validate total seats
    if (updates.totalSeats !== undefined) {
      if (
        !Number.isInteger(updates.totalSeats) ||
        updates.totalSeats < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Total seats must be a positive integer.",
        });
      }

      const bookedSeats =
        event.totalSeats - event.availableSeats;

      if (updates.totalSeats < bookedSeats) {
        return res.status(400).json({
          success: false,
          message:
            "Total seats cannot be less than seats already booked.",
        });
      }

      event.availableSeats +=
        updates.totalSeats - event.totalSeats;

      event.totalSeats = updates.totalSeats;
    }

    // Check whether important event details changed
    const shouldNotifyCustomers =
      (updates.title !== undefined &&
        updates.title !== event.title) ||
      (updates.location !== undefined &&
        updates.location !== event.location) ||
      (updates.date !== undefined &&
        updates.date.getTime() !==
          new Date(event.date).getTime());

    // Apply updates
    for (const [key, value] of Object.entries(updates)) {
      if (key !== "totalSeats") {
        event[key] = value;
      }
    }

    await event.save();

    // Notify confirmed customers only when event details change
    if (shouldNotifyCustomers) {
      const updatedEvent = {
        title: event.title,
        date: event.date,
        location: event.location,
      };

      enqueueEmailJob(
        "event-update-notification",
        async () => {
          const bookings = await Booking.find({
            event: event._id,
            status: "confirmed",
          }).populate("customer", "name email");

          const uniqueRecipients = [
            ...new Map(
              bookings
                .filter((booking) => booking.customer?.email)
                .map((booking) => [
                  booking.customer._id.toString(),
                  {
                    name: booking.customer.name,
                    email: booking.customer.email,
                  },
                ])
            ).values(),
          ];

          if (uniqueRecipients.length === 0) {
            console.log(
              "[EMAIL JOB] No booked customers to notify."
            );
            return;
          }

          const result = await sendEventUpdateNotification({
            recipients: uniqueRecipients,
            event: updatedEvent,
          });

          console.log(
            `[EMAIL JOB] Event notifications: ${result.sent} sent, ${result.failed} failed`
          );
        }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Event updated successfully.",
      event,
    });
  } catch (error) {
    console.error("Update event error:", error.message);

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Organizer owner only
export const deleteEvent = async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findOne({
      _id: req.params.id,
      organizer: req.user._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message:
          "Event not found or you are not its organizer.",
      });
    }

    if (event.totalSeats !== event.availableSeats) {
      return res.status(409).json({
        success: false,
        message: "Cannot delete an event that has bookings.",
      });
    }

    await event.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Delete event error:", error);

    return res.status(500).json({
      success: false,
      message: "Could not delete event.",
    });
  }
};
