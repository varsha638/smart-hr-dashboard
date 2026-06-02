import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Users,
  CheckSquare,
  CalendarDays,
  Clock,
  TrendingUp,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Reports() {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all required data for reports
  const fetchReportData = async () => {
    try {
      setLoading(true);

      const [employeeRes, taskRes, leaveRes, attendanceRes] =
        await Promise.all([
          api.get("/employees"),
          api.get("/tasks"),
          api.get("/leaves"),
          api.get("/attendance"),
        ]);

      setEmployees(employeeRes.data.employees || []);
      setTasks(taskRes.data.tasks || []);
      setLeaves(leaveRes.data.leaves || []);
      setAttendance(attendanceRes.data.attendance || []);
    } catch (error) {
      console.error("Failed to fetch report data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  // Department-wise employee count
  const departmentData = Object.values(
    employees.reduce((acc, employee) => {
      const department = employee.department || "No Department";

      if (!acc[department]) {
        acc[department] = {
          name: department,
          employees: 0,
        };
      }

      acc[department].employees += 1;
      return acc;
    }, {})
  );

  // Task status count
  const taskStatusData = [
    {
      name: "Todo",
      value: tasks.filter((task) => task.status === "todo").length,
    },
    {
      name: "In Progress",
      value: tasks.filter((task) => task.status === "in_progress").length,
    },
    {
      name: "Review",
      value: tasks.filter((task) => task.status === "review").length,
    },
    {
      name: "Completed",
      value: tasks.filter((task) => task.status === "completed").length,
    },
  ];

  // Leave status count
  const leaveStatusData = [
    {
      name: "Pending",
      value: leaves.filter((leave) => leave.status === "pending").length,
    },
    {
      name: "Approved",
      value: leaves.filter((leave) => leave.status === "approved").length,
    },
    {
      name: "Rejected",
      value: leaves.filter((leave) => leave.status === "rejected").length,
    },
  ];

  // Attendance status count
  const attendanceStatusData = [
    {
      name: "Present",
      value: attendance.filter((item) => item.status === "present").length,
    },
    {
      name: "Absent",
      value: attendance.filter((item) => item.status === "absent").length,
    },
    {
      name: "Late",
      value: attendance.filter((item) => item.status === "late").length,
    },
  ];

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  ).length;

  const taskCompletionRate =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const presentAttendance = attendance.filter(
    (item) => item.status === "present"
  ).length;

  const attendanceRate =
    attendance.length > 0
      ? Math.round((presentAttendance / attendance.length) * 100)
      : 0;

  const pendingLeaves = leaves.filter(
    (leave) => leave.status === "pending"
  ).length;

  const chartColors = ["#2563eb", "#7c3aed", "#f97316", "#059669", "#dc2626"];

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>Reports & Analytics</h2>
            <p>
              Analyze employees, tasks, leaves and attendance performance.
            </p>
          </div>
        </section>

        {loading && <div className="loading-strip">Loading reports...</div>}

        <section className="report-summary-grid">
          <div className="report-card gradient-blue">
            <Users size={26} />
            <div>
              <p>Total Employees</p>
              <h2>{employees.length}</h2>
            </div>
          </div>

          <div className="report-card gradient-purple">
            <CheckSquare size={26} />
            <div>
              <p>Task Completion</p>
              <h2>{taskCompletionRate}%</h2>
            </div>
          </div>

          <div className="report-card gradient-orange">
            <CalendarDays size={26} />
            <div>
              <p>Pending Leaves</p>
              <h2>{pendingLeaves}</h2>
            </div>
          </div>

          <div className="report-card gradient-green">
            <Clock size={26} />
            <div>
              <p>Attendance Rate</p>
              <h2>{attendanceRate}%</h2>
            </div>
          </div>
        </section>

        <section className="reports-grid">
          <div className="report-panel">
            <div className="panel-header">
              <div>
                <h2>Department-wise Employees</h2>
                <p>Employee distribution by department</p>
              </div>
              <TrendingUp size={22} />
            </div>

            <div className="report-chart">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={departmentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="employees" fill="#2563eb" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="report-panel">
            <div className="panel-header">
              <div>
                <h2>Task Status</h2>
                <p>Current task progress summary</p>
              </div>
            </div>

            <div className="report-chart">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={95}
                    label
                  >
                    {taskStatusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index % chartColors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="report-panel">
            <div className="panel-header">
              <div>
                <h2>Leave Status</h2>
                <p>Pending, approved and rejected requests</p>
              </div>
            </div>

            <div className="report-list">
              {leaveStatusData.map((item, index) => (
                <div className="report-list-item" key={item.name}>
                  <div className="report-list-left">
                    <span
                      className="report-dot"
                      style={{
                        background: chartColors[index % chartColors.length],
                      }}
                    ></span>
                    <strong>{item.name}</strong>
                  </div>

                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="report-panel">
            <div className="panel-header">
              <div>
                <h2>Attendance Status</h2>
                <p>Present, absent and late records</p>
              </div>
            </div>

            <div className="report-list">
              {attendanceStatusData.map((item, index) => (
                <div className="report-list-item" key={item.name}>
                  <div className="report-list-left">
                    <span
                      className="report-dot"
                      style={{
                        background: chartColors[index % chartColors.length],
                      }}
                    ></span>
                    <strong>{item.name}</strong>
                  </div>

                  <span>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Reports;