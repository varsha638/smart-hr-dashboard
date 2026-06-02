import { useEffect, useState } from "react";
import { CalendarDays, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Attendance() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const [attendance, setAttendance] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  // Fetch attendance records from backend
  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const response = await api.get("/attendance");
      setAttendance(response.data.attendance);
    } catch (error) {
      console.error("Failed to fetch attendance records:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);
useEffect(() => {
  const querySearch = searchParams.get("search") || "";
  setSearchTerm(querySearch);
}, [searchParams]);
  // Format MySQL date
  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Delete attendance record - admin only
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this attendance record?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/attendance/${id}`);
      fetchAttendance();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete attendance.");
    }
  };

  // Employee sees only their own attendance
  const visibleAttendance =
    user?.role === "employee"
      ? attendance.filter(
          (record) => Number(record.employee_id) === Number(user.employee_id)
        )
      : attendance;

  // Search and filter
  const filteredAttendance = visibleAttendance.filter((record) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      record.employee_name?.toLowerCase().includes(search) ||
      record.employee_email?.toLowerCase().includes(search) ||
      record.employee_department?.toLowerCase().includes(search) ||
      record.employee_position?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ? true : record.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>{user?.role === "employee" ? "My Attendance" : "Attendance"}</h2>
            <p>
              {user?.role === "employee"
                ? "View your attendance history."
                : "Track daily employee attendance, check-in and check-out time."}
            </p>
          </div>

          {/* Employee cannot mark attendance */}
          {user?.role !== "employee" && (
            <button
              className="primary-action-btn"
              onClick={() => navigate("/attendance/add")}
            >
              <Plus size={18} />
              Mark Attendance
            </button>
          )}
        </section>

        <section className="table-card">
          <div className="table-toolbar">
            <div className="employee-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by employee, department, position..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
            </select>

            <span className="table-count">
              {filteredAttendance.length} records
            </span>
          </div>

          {loading ? (
            <div className="empty-state">Loading attendance records...</div>
          ) : filteredAttendance.length === 0 ? (
            <div className="empty-state">No attendance records found.</div>
          ) : (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Check In</th>
                    <th>Check Out</th>
                    {user?.role !== "employee" && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {filteredAttendance.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="employee-avatar">
                            {record.employee_name?.charAt(0)}
                          </div>
                          <div>
                            <strong>{record.employee_name}</strong>
                            <span>
                              {record.employee_department || "-"} •{" "}
                              {record.employee_position || "-"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="deadline-cell">
                          <CalendarDays size={16} />
                          {formatDate(record.attendance_date)}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`attendance-status attendance-${record.status}`}
                        >
                          {record.status}
                        </span>
                      </td>

                      <td>{record.check_in || "-"}</td>
                      <td>{record.check_out || "-"}</td>

                      {/* Employee cannot edit/delete attendance */}
                      {user?.role !== "employee" && (
                        <td>
                          <div className="action-buttons">
                            <button
                              className="icon-btn edit-btn"
                              onClick={() =>
                                navigate(`/attendance/edit/${record.id}`)
                              }
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="icon-btn delete-btn"
                              onClick={() => handleDelete(record.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Attendance;