// Import express and controller functions
const express = require("express");
const { register, login } = require("../controllers/auth.controller");

// Create router
const router = express.Router();

// Register route
// POST http://localhost:5000/api/auth/register
router.post("/register", register);

// Login route
// POST http://localhost:5000/api/auth/login
router.post("/login", login);

module.exports = router;