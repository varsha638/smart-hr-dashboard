const db = require("../config/db");

// MARK ATTENDANCE
const addAttendance = async (req, res) => {
  try {
    const {
      employee_id,
      attendance_date,
      status,
      check_in,
      check_out,
    } = req.body;

    // Basic validation
    if (!employee_id || !attendance_date || !status) {
      return res.status(400).json({
        success: false,
        message: "Employee, attendance date and status are required",
      });
    }

    // Check employee exists
    const [employee] = await db.query("SELECT id FROM employees WHERE id = ?", [
      employee_id,
    ]);

    if (employee.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Prevent duplicate attendance for same employee on same date
    const [existingAttendance] = await db.query(
      "SELECT * FROM attendance WHERE employee_id = ? AND attendance_date = ?",
      [employee_id, attendance_date]
    );

    if (existingAttendance.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Attendance already marked for this employee on this date",
      });
    }

    // Insert attendance record
    await db.query(
      `INSERT INTO attendance
      (employee_id, attendance_date, status, check_in, check_out)
      VALUES (?, ?, ?, ?, ?)`,
      [
        employee_id,
        attendance_date,
        status || "present",
        check_in || null,
        check_out || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Attendance marked successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to mark attendance",
      error: error.message,
    });
  }
};

// GET ALL ATTENDANCE RECORDS
const getAttendance = async (req, res) => {
  try {
    const [attendance] = await db.query(
      `SELECT
        attendance.*,
        employees.name AS employee_name,
        employees.email AS employee_email,
        employees.department AS employee_department,
        employees.position AS employee_position
       FROM attendance
       INNER JOIN employees ON attendance.employee_id = employees.id
       ORDER BY attendance.attendance_date DESC, attendance.created_at DESC`
    );

    res.json({
      success: true,
      count: attendance.length,
      attendance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance records",
      error: error.message,
    });
  }
};

// GET SINGLE ATTENDANCE RECORD
const getAttendanceById = async (req, res) => {
  try {
    const { id } = req.params;

    const [attendance] = await db.query(
      `SELECT
        attendance.*,
        employees.name AS employee_name,
        employees.email AS employee_email,
        employees.department AS employee_department,
        employees.position AS employee_position
       FROM attendance
       INNER JOIN employees ON attendance.employee_id = employees.id
       WHERE attendance.id = ?`,
      [id]
    );

    if (attendance.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    res.json({
      success: true,
      attendance: attendance[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch attendance record",
      error: error.message,
    });
  }
};

// UPDATE ATTENDANCE
const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      employee_id,
      attendance_date,
      status,
      check_in,
      check_out,
    } = req.body;

    // Check attendance exists
    const [attendance] = await db.query("SELECT * FROM attendance WHERE id = ?", [
      id,
    ]);

    if (attendance.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    // Check employee exists
    const [employee] = await db.query("SELECT id FROM employees WHERE id = ?", [
      employee_id,
    ]);

    if (employee.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Check duplicate attendance, excluding current record
    const [duplicate] = await db.query(
      `SELECT * FROM attendance
       WHERE employee_id = ? AND attendance_date = ? AND id != ?`,
      [employee_id, attendance_date, id]
    );

    if (duplicate.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Another attendance record already exists for this employee on this date",
      });
    }

    await db.query(
      `UPDATE attendance
       SET employee_id = ?, attendance_date = ?, status = ?, check_in = ?, check_out = ?
       WHERE id = ?`,
      [
        employee_id,
        attendance_date,
        status || "present",
        check_in || null,
        check_out || null,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Attendance updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update attendance",
      error: error.message,
    });
  }
};

// DELETE ATTENDANCE
const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;

    const [attendance] = await db.query("SELECT * FROM attendance WHERE id = ?", [
      id,
    ]);

    if (attendance.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found",
      });
    }

    await db.query("DELETE FROM attendance WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Attendance deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete attendance",
      error: error.message,
    });
  }
};

module.exports = {
  addAttendance,
  getAttendance,
  getAttendanceById,
  updateAttendance,
  deleteAttendance,
};