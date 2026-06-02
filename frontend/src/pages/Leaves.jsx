import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Leaves() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const [leaves, setLeaves] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  // Fetch leave requests from backend
  const fetchLeaves = async () => {
    try {
      setLoading(true);

      const response = await api.get("/leaves");
      setLeaves(response.data.leaves);
    } catch (error) {
      console.error("Failed to fetch leave requests:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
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

  // Approve or reject leave - admin only
  const updateLeaveStatus = async (id, status) => {
    try {
      await api.patch(`/leaves/${id}/status`, { status });
      fetchLeaves();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update leave status.");
    }
  };

  // Delete leave request
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this leave request?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/leaves/${id}`);
      fetchLeaves();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete leave request.");
    }
  };

  // Employee sees only their own leaves
  const visibleLeaves =
    user?.role === "employee"
      ? leaves.filter((leave) => Number(leave.employee_id) === Number(user.employee_id))
      : leaves;

  // Search and status filter
  const filteredLeaves = visibleLeaves.filter((leave) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      leave.employee_name?.toLowerCase().includes(search) ||
      leave.employee_email?.toLowerCase().includes(search) ||
      leave.employee_department?.toLowerCase().includes(search) ||
      leave.leave_type?.toLowerCase().includes(search) ||
      leave.reason?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ? true : leave.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>{user?.role === "employee" ? "My Leaves" : "Leave Management"}</h2>
            <p>
              {user?.role === "employee"
                ? "Apply leave and track your leave request status."
                : "Review, approve, reject and track employee leave requests."}
            </p>
          </div>

          <button
            className="primary-action-btn"
            onClick={() => navigate("/leaves/apply")}
          >
            Apply Leave
          </button>
        </section>

        <section className="table-card">
          <div className="table-toolbar">
            <div className="employee-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by employee, department, leave type..."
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
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>

            <span className="table-count">
              {filteredLeaves.length} requests
            </span>
          </div>

          {loading ? (
            <div className="empty-state">Loading leave requests...</div>
          ) : filteredLeaves.length === 0 ? (
            <div className="empty-state">No leave requests found.</div>
          ) : (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredLeaves.map((leave) => (
                    <tr key={leave.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="employee-avatar">
                            {leave.employee_name?.charAt(0)}
                          </div>
                          <div>
                            <strong>{leave.employee_name}</strong>
                            <span>
                              {leave.employee_department || "-"} •{" "}
                              {leave.employee_position || "-"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>{leave.leave_type}</td>

                      <td>
                        <div className="deadline-cell">
                          <CalendarDays size={16} />
                          {formatDate(leave.start_date)} -{" "}
                          {formatDate(leave.end_date)}
                        </div>
                      </td>

                      <td>
                        <div className="leave-reason">
                          {leave.reason || "-"}
                        </div>
                      </td>

                      <td>
                        <span className={`leave-status leave-${leave.status}`}>
                          {leave.status}
                        </span>
                      </td>

                      <td>
                        <div className="action-buttons">
                          {/* Only admin can approve/reject */}
                          {user?.role !== "employee" && (
                            <>
                              <button
                                className="icon-btn approve-btn"
                                title="Approve"
                                onClick={() =>
                                  updateLeaveStatus(leave.id, "approved")
                                }
                              >
                                <CheckCircle size={16} />
                              </button>

                              <button
                                className="icon-btn reject-btn"
                                title="Reject"
                                onClick={() =>
                                  updateLeaveStatus(leave.id, "rejected")
                                }
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}

                          <button
                            className="icon-btn delete-btn"
                            title="Delete"
                            onClick={() => handleDelete(leave.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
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

export default Leaves;