const express = require("express");
const {
  addEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employee.controller");

const router = express.Router();

// POST /api/employees
router.post("/", addEmployee);

// GET /api/employees
router.get("/", getEmployees);

// GET /api/employees/:id
router.get("/:id", getEmployeeById);

// PUT /api/employees/:id
router.put("/:id", updateEmployee);

// DELETE /api/employees/:id
router.delete("/:id", deleteEmployee);

module.exports = router;