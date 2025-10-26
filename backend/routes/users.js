const express = require("express");
const UserController = require("../controllers/userController");
const { auth, adminAuth } = require("../middleware/auth");
const router = express.Router();

// All routes are protected
router.use(auth);

// GET /api/users/profile
router.get("/profile", UserController.getProfile);

// PUT /api/users/profile
router.put("/profile", UserController.updateProfile);

// PUT /api/users/change-password
router.put("/change-password", UserController.changePassword);

// GET /api/users
router.get("/", adminAuth, UserController.getAllUsers);

// GET /api/users/search
router.get("/search", UserController.searchUsers);

// GET /api/users/school/:schoolId
router.get("/school/:schoolId", UserController.getAlumniBySchool);

// GET /api/users/:id
router.get("/:id", UserController.getUserById);

// PUT /api/users/:id
router.put("/:id", adminAuth, UserController.updateUser);

module.exports = router;
