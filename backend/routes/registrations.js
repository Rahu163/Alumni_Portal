const express = require("express");
const RegistrationController = require("../controllers/registrationController");
const { auth } = require("../middleware/auth");
const router = express.Router();

// All routes are protected
router.use(auth);

// GET /api/registrations/my-registrations
router.get("/my-registrations", RegistrationController.getMyRegistrations);

module.exports = router;
