
import express from "express";

import {
  createBooking,
  confirmDemoPayment,
  cancelBooking,
  getMyBookings
} from "../controllers/bookingController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Authentication and attendee role required
router.use(protect);
router.use(authorize("attendee"));

// Create a new booking
router.post("/create", createBooking);

// Confirm demo payment
router.post("/:bookingId/confirm-demo", confirmDemoPayment);

// Cancel pending booking
router.post("/:bookingId/cancel", cancelBooking);

// Get user's booking history
router.get("/my-bookings", getMyBookings);

export default router;
