const db = require("../config/db");

// GET DASHBOARD STATS
const getDashboardStats = async (req, res) => {
  try {
    // Total employees
    const [employeeRows] = await db.query(
      "SELECT COUNT(*) AS totalEmployees FROM employees"
    );

    // Active employees
    const [activeEmployeeRows] = await db.query(
      "SELECT COUNT(*) AS activeEmployees FROM employees WHERE status = 'active'"
    );

    // Total tasks
    const [taskRows] = await db.query(
      "SELECT COUNT(*) AS totalTasks FROM tasks"
    );

    // Active tasks means not completed
    const [activeTaskRows] = await db.query(
      "SELECT COUNT(*) AS activeTasks FROM tasks WHERE status != 'completed'"
    );

    // Completed tasks
    const [completedTaskRows] = await db.query(
      "SELECT COUNT(*) AS completedTasks FROM tasks WHERE status = 'completed'"
    );

    // Pending leaves
    const [pendingLeaveRows] = await db.query(
      "SELECT COUNT(*) AS pendingLeaves FROM leaves WHERE status = 'pending'"
    );

    // Approved leaves
    const [approvedLeaveRows] = await db.query(
      "SELECT COUNT(*) AS approvedLeaves FROM leaves WHERE status = 'approved'"
    );

    // Today's attendance records
    const [todayAttendanceRows] = await db.query(
      "SELECT COUNT(*) AS todayAttendance FROM attendance WHERE attendance_date = CURDATE()"
    );

    // Today's present count
    const [todayPresentRows] = await db.query(
      "SELECT COUNT(*) AS todayPresent FROM attendance WHERE attendance_date = CURDATE() AND status = 'present'"
    );

    // Total attendance records
    const [attendanceRows] = await db.query(
      "SELECT COUNT(*) AS totalAttendance FROM attendance"
    );

    // Present records
    const [presentRows] = await db.query(
      "SELECT COUNT(*) AS presentCount FROM attendance WHERE status = 'present'"
    );

    // Calculate attendance percentage
    const totalAttendance = attendanceRows[0].totalAttendance;
    const presentCount = presentRows[0].presentCount;

    const attendanceRate =
      totalAttendance > 0
        ? Math.round((presentCount / totalAttendance) * 100)
        : 0;

    res.json({
      success: true,
      stats: {
        totalEmployees: employeeRows[0].totalEmployees,
        activeEmployees: activeEmployeeRows[0].activeEmployees,
        totalTasks: taskRows[0].totalTasks,
        activeTasks: activeTaskRows[0].activeTasks,
        completedTasks: completedTaskRows[0].completedTasks,
        pendingLeaves: pendingLeaveRows[0].pendingLeaves,
        approvedLeaves: approvedLeaveRows[0].approvedLeaves,
        todayAttendance: todayAttendanceRows[0].todayAttendance,
        todayPresent: todayPresentRows[0].todayPresent,
        attendanceRate,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard stats",
      error: error.message,
    });
  }
};

// GET RECENT ACTIVITIES
const getRecentActivities = async (req, res) => {
  try {
    // Latest employees
    const [employees] = await db.query(
      `SELECT 
        'employee' AS type,
        name AS title,
        CONCAT('New employee added in ', IFNULL(department, 'No Department')) AS description,
        created_at
       FROM employees
       ORDER BY created_at DESC
       LIMIT 3`
    );

    // Latest tasks
    const [tasks] = await db.query(
      `SELECT 
        'task' AS type,
        title,
        CONCAT('Task status: ', status) AS description,
        created_at
       FROM tasks
       ORDER BY created_at DESC
       LIMIT 3`
    );

    // Latest leaves
    const [leaves] = await db.query(
      `SELECT 
        'leave' AS type,
        leave_type AS title,
        CONCAT('Leave status: ', status) AS description,
        created_at
       FROM leaves
       ORDER BY created_at DESC
       LIMIT 3`
    );

    const activities = [...employees, ...tasks, ...leaves]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5);

    res.json({
      success: true,
      activities,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch recent activities",
      error: error.message,
    });
  }
};

module.exports = {
  getDashboardStats,
  getRecentActivities,
};