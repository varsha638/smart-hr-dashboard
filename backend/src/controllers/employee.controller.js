const db = require("../config/db");
const bcrypt = require("bcryptjs");
// ADD EMPLOYEE
const addEmployee = async (req, res) => {
  try {
    const {
      employee_code,
      name,
      email,
      phone,
      department,
      position,
      salary,
      status,
      joining_date,
    } = req.body;

    // Basic validation
    if (!employee_code || !name || !email) {
      return res.status(400).json({
        success: false,
        message: "Employee code, name and email are required",
      });
    }

    // Check duplicate employee code or email
    const [existingEmployee] = await db.query(
      "SELECT * FROM employees WHERE employee_code = ? OR email = ?",
      [employee_code, email]
    );

    if (existingEmployee.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Employee code or email already exists",
      });
    }

    // Insert employee
const [employeeResult] = await db.query(
  `INSERT INTO employees 
  (employee_code, name, email, phone, department, position, salary, status, joining_date)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [
    employee_code,
    name,
    email,
    phone || null,
    department || null,
    position || null,
    salary || null,
    status || "active",
    joining_date || null,
  ]
);

// Get new employee id
const newEmployeeId = employeeResult.insertId;

// Create default login account for employee
const defaultPassword = "Welcome@123";
const hashedPassword = await bcrypt.hash(defaultPassword, 10);

// Check if login user already exists
const [existingUser] = await db.query("SELECT * FROM users WHERE email = ?", [
  email,
]);

if (existingUser.length === 0) {
  await db.query(
    `INSERT INTO users (name, email, password, role, employee_id)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email, hashedPassword, "employee", newEmployeeId]
  );
}

    res.status(201).json({
      success: true,
      message: "Employee added successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add employee",
      error: error.message,
    });
  }
};

// GET ALL EMPLOYEES
const getEmployees = async (req, res) => {
  try {
    const [employees] = await db.query(
      "SELECT * FROM employees ORDER BY created_at DESC"
    );

    res.json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch employees",
      error: error.message,
    });
  }
};

// GET SINGLE EMPLOYEE
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    const [employees] = await db.query("SELECT * FROM employees WHERE id = ?", [
      id,
    ]);

    if (employees.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    res.json({
      success: true,
      employee: employees[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch employee",
      error: error.message,
    });
  }
};

// UPDATE EMPLOYEE
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      employee_code,
      name,
      email,
      phone,
      department,
      position,
      salary,
      status,
      joining_date,
    } = req.body;

    // Check employee exists
    const [employee] = await db.query("SELECT * FROM employees WHERE id = ?", [
      id,
    ]);

    if (employee.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    // Update employee
    await db.query(
      `UPDATE employees 
       SET employee_code = ?, name = ?, email = ?, phone = ?, department = ?, 
           position = ?, salary = ?, status = ?, joining_date = ?
       WHERE id = ?`,
      [
        employee_code,
        name,
        email,
        phone || null,
        department || null,
        position || null,
        salary || null,
        status || "active",
        joining_date || null,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Employee updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update employee",
      error: error.message,
    });
  }
};

// DELETE EMPLOYEE
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    // Check employee exists
    const [employee] = await db.query("SELECT * FROM employees WHERE id = ?", [
      id,
    ]);

    if (employee.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    await db.query("DELETE FROM employees WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Employee deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete employee",
      error: error.message,
    });
  }
};

module.exports = {
  addEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};