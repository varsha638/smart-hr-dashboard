const express = require("express");
const {
  getDashboardStats,
  getRecentActivities,
} = require("../controllers/dashboard.controller");

const router = express.Router();

// GET /api/dashboard/stats
router.get("/stats", getDashboardStats);

// GET /api/dashboard/activities
router.get("/activities", getRecentActivities);

module.exports = router;