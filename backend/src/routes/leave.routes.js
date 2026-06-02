const express = require("express");
const {
  addLeave,
  getLeaves,
  getLeaveById,
  updateLeave,
  updateLeaveStatus,
  deleteLeave,
} = require("../controllers/leave.controller");

const router = express.Router();

// POST /api/leaves
router.post("/", addLeave);

// GET /api/leaves
router.get("/", getLeaves);

// GET /api/leaves/:id
router.get("/:id", getLeaveById);

// PUT /api/leaves/:id
router.put("/:id", updateLeave);

// PATCH /api/leaves/:id/status
router.patch("/:id/status", updateLeaveStatus);

// DELETE /api/leaves/:id
router.delete("/:id", deleteLeave);

module.exports = router;