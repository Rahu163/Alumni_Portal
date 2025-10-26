const express = require("express");
const NewsController = require("../controllers/newsController");
const { auth, adminAuth, optionalAuth } = require("../middleware/auth");
const { validateNews } = require("../middleware/validation");
const router = express.Router();

// Public routes (viewing news)
router.get("/", optionalAuth, NewsController.getAllNews);
router.get("/latest", optionalAuth, NewsController.getLatestNews);
router.get("/:id", optionalAuth, NewsController.getNewsById);

// Protected routes (require authentication)
router.use(auth);

// POST /api/news/create
router.post("/create", adminAuth, validateNews, NewsController.createNews);

// DELETE /api/news/:id
router.delete("/:id", adminAuth, NewsController.deleteNews);

module.exports = router;
