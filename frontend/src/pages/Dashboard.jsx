import { useEffect, useState } from "react";
import {
  Users,
  CheckSquare,
  CalendarDays,
  Clock,
  Activity,
} from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import StatCard from "../components/StatCard";
import api from "../services/api";

function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeTasks: 0,
    pendingLeaves: 0,
    attendanceRate: 0,
    completedTasks: 0,
    todayAttendance: 0,
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch dashboard stats from backend
  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const statsResponse = await api.get("/dashboard/stats");
      const activitiesResponse = await api.get("/dashboard/activities");

      setStats(statsResponse.data.stats);
      setActivities(activitiesResponse.data.activities);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Return dot color based on activity type
  const getActivityDotClass = (type) => {
    if (type === "employee") return "blue-dot";
    if (type === "task") return "purple-dot";
    if (type === "leave") return "orange-dot";
    return "blue-dot";
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        {loading && <div className="loading-strip">Loading dashboard...</div>}

        <section className="stats-grid">
          <StatCard
            title="Total Employees"
            value={stats.totalEmployees}
            subtitle={`${stats.activeEmployees || 0} active employees`}
            icon={<Users size={26} />}
            variant="blue"
          />

          <StatCard
            title="Active Tasks"
            value={stats.activeTasks}
            subtitle={`${stats.completedTasks || 0} completed tasks`}
            icon={<CheckSquare size={26} />}
            variant="purple"
          />

          <StatCard
            title="Pending Leaves"
            value={stats.pendingLeaves}
            subtitle={`${stats.approvedLeaves || 0} approved leaves`}
            icon={<CalendarDays size={26} />}
            variant="orange"
          />

          <StatCard
            title="Attendance Rate"
            value={`${stats.attendanceRate}%`}
            subtitle={`${stats.todayAttendance || 0} records marked today`}
            icon={<Clock size={26} />}
            variant="green"
          />
        </section>

        <section className="dashboard-grid">
          <div className="dashboard-panel large-panel">
            <div className="panel-header">
              <div>
                <h2>Workforce Performance</h2>
                <p>Real-time overview based on employee records</p>
              </div>
              <span className="badge">Live</span>
            </div>

            <div className="performance-summary">
              <div className="performance-card">
                <Activity size={24} />
                <h3>{stats.totalTasks || 0}</h3>
                <p>Total Tasks</p>
              </div>

              <div className="performance-card">
                <CheckSquare size={24} />
                <h3>{stats.completedTasks || 0}</h3>
                <p>Completed Tasks</p>
              </div>

              <div className="performance-card">
                <Users size={24} />
                <h3>{stats.activeEmployees || 0}</h3>
                <p>Active Employees</p>
              </div>

              <div className="performance-card">
                <Clock size={24} />
                <h3>{stats.todayPresent || 0}</h3>
                <p>Present Today</p>
              </div>
            </div>

            <div className="chart-placeholder">
              <div
                className="bar bar-1"
                style={{ height: `${Math.max(stats.totalEmployees * 10, 25)}%` }}
              ></div>
              <div
                className="bar bar-2"
                style={{ height: `${Math.max(stats.totalTasks * 10, 25)}%` }}
              ></div>
              <div
                className="bar bar-3"
                style={{ height: `${Math.max(stats.activeTasks * 10, 25)}%` }}
              ></div>
              <div
                className="bar bar-4"
                style={{ height: `${Math.max(stats.completedTasks * 10, 25)}%` }}
              ></div>
              <div
                className="bar bar-5"
                style={{ height: `${Math.max(stats.pendingLeaves * 10, 25)}%` }}
              ></div>
              <div
                className="bar bar-6"
                style={{ height: `${Math.max(stats.attendanceRate, 25)}%` }}
              ></div>
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="panel-header">
              <div>
                <h2>Recent Activities</h2>
                <p>Latest HR actions from database</p>
              </div>
            </div>

            <div className="activity-list">
              {activities.length === 0 ? (
                <div className="empty-state small-empty">
                  No recent activities found.
                </div>
              ) : (
                activities.map((activity, index) => (
                  <div className="activity-item" key={index}>
                    <span
                      className={`dot ${getActivityDotClass(activity.type)}`}
                    ></span>
                    <div>
                      <strong>{activity.title}</strong>
                      <p>{activity.description}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;