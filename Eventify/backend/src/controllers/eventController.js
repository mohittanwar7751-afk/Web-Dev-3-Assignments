import Booking from "../models/Booking.js";
import Event from "../models/Event.js";

// Get all events and search
export const getEvents = async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {
      date: { $gte: new Date() }
    };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { venue: { $regex: search, $options: "i" } }
      ];
    }

    if (category) {
      filter.category = category;
    }

    const events = await Event.find(filter)
      .populate("organizer", "name")
      .sort({ date: 1 });

    res.json(events);

  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch events"
    });
  }
};

// Get single event
export const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("organizer", "name");

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.json(event);

  } catch (error) {
    res.status(400).json({
      message: "Invalid event ID"
    });
  }
};

// Create event
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      venue,
      date,
      price,
      totalTickets,
      image
    } = req.body;

    if (
      !title || !description || !category ||
      !venue || !date ||
      price === undefined || totalTickets === undefined
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const eventDate = new Date(date);
    const priceValue = Number(price);
    const ticketCount = Number(totalTickets);

    if (
      Number.isNaN(eventDate.getTime()) ||
      eventDate <= new Date() ||
      !Number.isFinite(priceValue) ||
      priceValue < 0 ||
      !Number.isInteger(ticketCount) ||
      ticketCount < 1
    ) {
      return res.status(400).json({
        message: "Invalid date, price or ticket quantity"
      });
    }

    const event = await Event.create({
      title,
      description,
      category,
      venue,
      date: eventDate,
      price: priceValue,
      totalTickets: ticketCount,
      availableTickets: ticketCount,
      image,
      organizer: req.user._id
    });

    res.status(201).json({
      message: "Event created successfully",
      event
    });

  } catch (error) {
    res.status(500).json({
      message: "Event creation failed"
    });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "You cannot update this event"
      });
    }

    const allowedFields = [
      "title", "description", "category",
      "venue", "date", "price", "image"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        event[field] = req.body[field];
      }
    });

    if (req.body.date !== undefined) {
      const newDate = new Date(req.body.date);

      if (
        Number.isNaN(newDate.getTime()) ||
        newDate <= new Date()
      ) {
        return res.status(400).json({
          message: "Invalid event date"
        });
      }
    }

    if (
      req.body.price !== undefined &&
      (!Number.isFinite(Number(req.body.price)) ||
        Number(req.body.price) < 0)
    ) {
      return res.status(400).json({
        message: "Invalid ticket price"
      });
    }

    await event.save();

    res.json({
      message: "Event updated successfully",
      event
    });

  } catch (error) {
    res.status(400).json({
      message: "Event update failed"
    });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "You cannot delete this event"
      });
    }

    const existingBookings = await Booking.exists({
      event: event._id
    });

    if (existingBookings) {
      return res.status(400).json({
        message: "Cannot delete an event that has bookings"
      });
    }

    await event.deleteOne();

    res.json({
      message: "Event deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      message: "Event deletion failed"
    });
  }
};


// Get events created by logged-in organizer
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organizer: req.user._id
    }).sort({ createdAt: -1 });

    const eventIds = events.map((event) => event._id);

    const bookingStats = await Booking.aggregate([
      {
        $match: {
          event: { $in: eventIds },
          status: "confirmed"
        }
      },
      {
        $group: {
          _id: "$event",
          ticketsSold: { $sum: "$quantity" },
          revenue: { $sum: "$totalAmount" },
          totalBookings: { $sum: 1 }
        }
      }
    ]);

    const statsMap = new Map(
      bookingStats.map((item) => [
        item._id.toString(),
        item
      ])
    );

    const result = events.map((event) => {
      const stats = statsMap.get(event._id.toString());

      return {
        ...event.toObject(),
        ticketsSold: stats?.ticketsSold || 0,
        revenue: stats?.revenue || 0,
        totalBookings: stats?.totalBookings || 0
      };
    });

    res.json({
      success: true,
      events: result
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch organizer events"
    });
  }
};


// Get attendees of an organizer's event
export const getEventAttendees = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    if (
      event.organizer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({
        message: "You cannot view these attendees"
      });
    }

    const bookings = await Booking.find({
      event: event._id
    })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      event: event.title,
      attendees: bookings.map((booking) => ({
        bookingId: booking.bookingId,
        name: booking.user?.name || "Unavailable",
        email: booking.user?.email || "",
        quantity: booking.quantity,
        totalAmount: booking.totalAmount,
        status: booking.status,
        bookedAt: booking.createdAt
      }))
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch attendees"
    });
  }
};

