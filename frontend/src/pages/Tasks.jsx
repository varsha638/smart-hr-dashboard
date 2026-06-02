import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Pencil, CalendarDays } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Tasks() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  // Logged-in user from localStorage
  const user = JSON.parse(localStorage.getItem("user"));

  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await api.get("/tasks");
      setTasks(response.data.tasks);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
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

  // Delete task - admin only
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete task.");
    }
  };

  // Employee sees only their own assigned tasks
  const visibleTasks =
    user?.role === "employee"
      ? tasks.filter((task) => Number(task.assigned_to) === Number(user.employee_id))
      : tasks;

  // Search and status filter
  const filteredTasks = visibleTasks.filter((task) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(search) ||
      task.description?.toLowerCase().includes(search) ||
      task.employee_name?.toLowerCase().includes(search) ||
      task.employee_department?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ? true : task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>{user?.role === "employee" ? "My Tasks" : "Tasks"}</h2>
            <p>
              {user?.role === "employee"
                ? "View tasks assigned to you."
                : "Create, assign and track employee work progress."}
            </p>
          </div>

          {/* Employee should not add tasks */}
          {user?.role !== "employee" && (
            <button
              className="primary-action-btn"
              onClick={() => navigate("/tasks/add")}
            >
              <Plus size={18} />
              Add Task
            </button>
          )}
        </section>

        <section className="table-card">
          <div className="table-toolbar">
            <div className="employee-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by title, employee, department..."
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
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="completed">Completed</option>
            </select>

            <span className="table-count">{filteredTasks.length} tasks</span>
          </div>

          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">No tasks found.</div>
          ) : (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Assigned To</th>
                    <th>Department</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    {user?.role !== "employee" && <th>Actions</th>}
                  </tr>
                </thead>

                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <div className="task-cell">
                          <strong>{task.title}</strong>
                          <span>{task.description || "No description"}</span>
                        </div>
                      </td>

                      <td>{task.employee_name || "Unassigned"}</td>
                      <td>{task.employee_department || "-"}</td>

                      <td>
                        <span className={`priority-badge priority-${task.priority}`}>
                          {task.priority}
                        </span>
                      </td>

                      <td>
                        <span className={`task-status status-${task.status}`}>
                          {task.status?.replace("_", " ")}
                        </span>
                      </td>

                      <td>
                        <div className="deadline-cell">
                          <CalendarDays size={16} />
                          {formatDate(task.deadline)}
                        </div>
                      </td>

                      {/* Employee cannot edit/delete tasks */}
                      {user?.role !== "employee" && (
                        <td>
                          <div className="action-buttons">
                            <button
                              className="icon-btn edit-btn"
                              onClick={() => navigate(`/tasks/edit/${task.id}`)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              className="icon-btn delete-btn"
                              onClick={() => handleDelete(task.id)}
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

export default Tasks;