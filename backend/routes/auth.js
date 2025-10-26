const express = require("express");
const AuthController = require("../controllers/authController");
const { validateUserRegistration } = require("../middleware/validation");
const router = express.Router();

// PUBLIC ROUTES - NO AUTH MIDDLEWARE
router.post("/register", validateUserRegistration, AuthController.register);

//  POST /api/auth/login
router.post("/login", AuthController.login);

module.exports = router;
