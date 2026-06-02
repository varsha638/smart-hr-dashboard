const db = require("../config/db");

// ADD TASK
const addTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assigned_to,
      priority,
      status,
      deadline,
    } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    // If assigned_to is provided, check employee exists
    if (assigned_to) {
      const [employee] = await db.query(
        "SELECT id FROM employees WHERE id = ?",
        [assigned_to]
      );

      if (employee.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Assigned employee not found",
        });
      }
    }

    await db.query(
      `INSERT INTO tasks 
      (title, description, assigned_to, priority, status, deadline)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title,
        description || null,
        assigned_to || null,
        priority || "medium",
        status || "todo",
        deadline || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "Task added successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add task",
      error: error.message,
    });
  }
};

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const [tasks] = await db.query(
      `SELECT 
        tasks.*,
        employees.name AS employee_name,
        employees.email AS employee_email,
        employees.department AS employee_department
       FROM tasks
       LEFT JOIN employees ON tasks.assigned_to = employees.id
       ORDER BY tasks.created_at DESC`
    );

    res.json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};

// GET SINGLE TASK
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const [tasks] = await db.query(
      `SELECT 
        tasks.*,
        employees.name AS employee_name,
        employees.email AS employee_email
       FROM tasks
       LEFT JOIN employees ON tasks.assigned_to = employees.id
       WHERE tasks.id = ?`,
      [id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    res.json({
      success: true,
      task: tasks[0],
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch task",
      error: error.message,
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      assigned_to,
      priority,
      status,
      deadline,
    } = req.body;

    const [task] = await db.query("SELECT * FROM tasks WHERE id = ?", [id]);

    if (task.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (assigned_to) {
      const [employee] = await db.query(
        "SELECT id FROM employees WHERE id = ?",
        [assigned_to]
      );

      if (employee.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Assigned employee not found",
        });
      }
    }

    await db.query(
      `UPDATE tasks
       SET title = ?, description = ?, assigned_to = ?, priority = ?, status = ?, deadline = ?
       WHERE id = ?`,
      [
        title,
        description || null,
        assigned_to || null,
        priority || "medium",
        status || "todo",
        deadline || null,
        id,
      ]
    );

    res.json({
      success: true,
      message: "Task updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update task",
      error: error.message,
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const [task] = await db.query("SELECT * FROM tasks WHERE id = ?", [id]);

    if (task.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await db.query("DELETE FROM tasks WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete task",
      error: error.message,
    });
  }
};

module.exports = {
  addTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};