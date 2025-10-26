const express = require("express");
const EventController = require("../controllers/eventController");
const { auth, adminAuth, optionalAuth } = require("../middleware/auth");
const { validateEvent } = require("../middleware/validation");
const router = express.Router();

// Public routes (viewing events)
router.get("/", optionalAuth, EventController.getAllEvents);
router.get("/upcoming", optionalAuth, EventController.getUpcomingEvents);
router.get("/:id", optionalAuth, EventController.getEventById);

// Protected routes (require authentication)
router.use(auth);

// POST /api/events/create
router.post("/create", adminAuth, validateEvent, EventController.createEvent);

// POST /api/events/:id/register
router.post("/:id/register", EventController.registerForEvent);

// DELETE /api/events/:id/register
router.delete("/:id/register", EventController.cancelRegistration);

// DELETE /api/events/:id
router.delete("/:id", adminAuth, EventController.deleteEvent);

module.exports = router;
