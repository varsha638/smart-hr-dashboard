const express = require("express");
const {
  addAttendance,
  getAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
} = require("../controllers/attendance.controller");

const router = express.Router();

// POST /api/attendance
router.post("/", addAttendance);

// GET /api/attendance
router.get("/", getAttendance);

// GET /api/attendance/:id
router.get("/:id", getAttendanceById);

// PUT /api/attendance/:id
router.put("/:id", updateAttendance);

// DELETE /api/attendance/:id
router.delete("/:id", deleteAttendance);

module.exports = router;