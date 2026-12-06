
import { randomUUID } from "crypto";
import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import QRCode from "qrcode";

// 1. Create a booking and reserve tickets
export const createBooking = async (req, res) => {
  try {
    const { eventId, quantity } = req.body;

    if (!eventId || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid event ID and ticket quantity."
      });
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableTickets: { $gte: quantity },
        date: { $gt: new Date() }
      },
      {
        $inc: { availableTickets: -quantity }
      },
      { new: true }
    );

    if (!event) {
      return res.status(400).json({
        success: false,
        message: "Event is unavailable, has already passed, or has insufficient tickets."
      });
    }

    const bookingId = randomUUID();

    try {
      const booking = await Booking.create({
        bookingId,
        user: req.user._id,
        event: event._id,
        quantity,
        totalAmount: event.price * quantity,
        status: "pending",
        paymentMode: "demo"
      });

      return res.status(201).json({
        success: true,
        message: "Booking created. Complete demo payment to confirm.",
        booking
      });
    } catch (error) {
      // Restore tickets if booking creation fails
      await Event.findByIdAndUpdate(event._id, {
        $inc: { availableTickets: quantity }
      });
      throw error;
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. Confirm demo payment and generate QR ticket
export const confirmDemoPayment = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOne({
      bookingId,
      user: req.user._id
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (booking.status === "confirmed") {
      return res.json({
        success: true,
        message: "Booking is already confirmed.",
        booking
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be confirmed."
      });
    }

    const qrCode = await QRCode.toDataURL(booking.bookingId);

    const result = await Booking.updateOne(
      { _id: booking._id, status: "pending" },
      {
        $set: {
          status: "confirmed",
          qrCode
        }
      }
    );

    if (result.modifiedCount !== 1) {
      return res.status(409).json({
        success: false,
        message: "Booking status changed. Please refresh and try again."
      });
    }

    const confirmedBooking = await Booking.findById(booking._id)
      .populate("event", "title date venue")
      .populate("user", "name email");

    return res.json({
      success: true,
      message: "Demo payment successful! Your ticket is confirmed.",
      booking: confirmedBooking
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. Cancel a pending booking and release reserved tickets
export const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOneAndUpdate(
      {
        bookingId,
        user: req.user._id,
        status: "pending",
        inventoryReleased: false
      },
      {
        $set: {
          status: "cancelled",
          inventoryReleased: true
        }
      },
      { new: true }
    );

    if (!booking) {
      return res.status(400).json({
        success: false,
        message: "Booking not found or cannot be cancelled."
      });
    }

    await Event.findByIdAndUpdate(booking.event, {
      $inc: { availableTickets: booking.quantity }
    });

    return res.json({
      success: true,
      message: "Booking cancelled and tickets released."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 4. Get logged-in user's booking history
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event", "title date venue image price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      bookings
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
