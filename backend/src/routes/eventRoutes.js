
import express from "express";

import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} from "../controllers/eventController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

import {
  getMyEvents,
  getEventAttendees
} from "../controllers/eventController.js";

const router = express.Router();

// Public routes
router.get("/", getEvents);
router.get(
  "/organizer/my-events",
  protect,
  authorize("organizer", "admin"),
  getMyEvents
);
router.get("/:id", getEventById);

// Organizer and admin routes
router.post(
  "/",
  protect,
  authorize("organizer", "admin"),
  createEvent
);

router.put(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  updateEvent
);

router.delete(
  "/:id",
  protect,
  authorize("organizer", "admin"),
  deleteEvent
);

router.get(
  "/:id/attendees",
  protect,
  authorize("organizer", "admin"),
  getEventAttendees
);

export default router;
