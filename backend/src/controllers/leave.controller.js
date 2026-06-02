const db = require("../config/db");

// APPLY LEAVE
const addLeave = async (req, res) => {
  try {
    const { employee_id, leave_type, start_date, end_date, reason, status } =
      req.body;

    // Basic validation
    if (!employee_id || !leave_type || !start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message:
          "Employee, leave type, start date and end date are required",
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

    // Insert leave request
    await db.query(
      `INSERT INTO leaves 
      (employee_id, leave_type, start_date, end_date, reason, status)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        employee_id,
        leave_type,
        start_date,
        end_date,
        reason || null,
        status || "pending",
      ]
    );

    res.status(201).json({
      success: true,
      message: "Leave request submitted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to submit leave request",
      error: error.message,
    });
  }
};

// GET ALL LEAVES
const getLeaves = async (req, res) => {
  try {
    const [leaves] = await db.query(
      `SELECT 
        leaves.*,
        employees.name AS employee_name,
        employees.email AS employee_email,
        employees.department AS employee_department,
        employees.position AS employee_position
       FROM leaves
       INNER JOIN employees ON leaves.employee_id = employees.id
       ORDER BY leaves.created_at DESC`
    );

    res.json({
      success: true,
      count: leaves.length,
      leaves,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch leaves",
      error: error.message,
    });
  }
};

// GET SINGLE LEAVE
const getLeaveById = async (req, res) => {
  try {
    const { id } = req.params;

    const [leaves] = await db.query(
      `SELECT 
        leaves.*,
        employees.name AS employee_name,
        employees.email AS employee_email,
        employees.department AS employee_department
       FROM leaves
       INNER JOIN employees ON leaves.employee_id = employees.id
       WHERE leaves.id = ?`,
      [id]
    );

    if (leaves.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    res.json({
      success: true,
      leave: leaves[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch leave request",
      error: error.message,
    });
  }
};

// UPDATE LEAVE
const updateLeave = async (req, res) => {
  try {
    const { id } = req.params;
    const { employee_id, leave_type, start_date, end_date, reason, status } =
      req.body;

    // Check leave exists
    const [leave] = await db.query("SELECT * FROM leaves WHERE id = ?", [id]);

    if (leave.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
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

    await db.query(
      `UPDATE leaves
       SET employee_id = ?, leave_type = ?, start_date = ?, end_date = ?, reason = ?, status = ?
       WHERE id = ?`,
      [
        employee_id,
        leave_type,
        start_date,
        end_date,
        reason || null,
        status || "pending",
        id,
      ]
    );

    res.json({
      success: true,
      message: "Leave request updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update leave request",
      error: error.message,
    });
  }
};

// UPDATE LEAVE STATUS ONLY
const updateLeaveStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["pending", "approved", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending, approved, or rejected",
      });
    }

    const [leave] = await db.query("SELECT * FROM leaves WHERE id = ?", [id]);

    if (leave.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    await db.query("UPDATE leaves SET status = ? WHERE id = ?", [status, id]);

    res.json({
      success: true,
      message: `Leave request ${status} successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update leave status",
      error: error.message,
    });
  }
};

// DELETE LEAVE
const deleteLeave = async (req, res) => {
  try {
    const { id } = req.params;

    const [leave] = await db.query("SELECT * FROM leaves WHERE id = ?", [id]);

    if (leave.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Leave request not found",
      });
    }

    await db.query("DELETE FROM leaves WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Leave request deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete leave request",
      error: error.message,
    });
  }
};

module.exports = {
  addLeave,
  getLeaves,
  getLeaveById,
  updateLeave,
  updateLeaveStatus,
  deleteLeave,
};