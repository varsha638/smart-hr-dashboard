import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function TaskForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to: "",
    priority: "medium",
    status: "todo",
    deadline: "",
  });

  // Load employees for assign dropdown
  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data.employees);
    } catch (err) {
      setError("Failed to load employees.");
    }
  };

  // Load task details in edit mode
  const fetchTask = async () => {
    if (!isEditMode) return;

    try {
      setLoading(true);

      const response = await api.get(`/tasks/${id}`);
      const task = response.data.task;

      setFormData({
        title: task.title || "",
        description: task.description || "",
        assigned_to: task.assigned_to || "",
        priority: task.priority || "medium",
        status: task.status || "todo",
        deadline: task.deadline ? task.deadline.split("T")[0] : "",
      });
    } catch (err) {
      setError("Failed to load task details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchTask();
  }, [id]);

  // Update form values
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit add/update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        assigned_to: formData.assigned_to || null,
      };

      if (isEditMode) {
        await api.put(`/tasks/${id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      navigate("/tasks");
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong while saving task."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>{isEditMode ? "Edit Task" : "Add Task"}</h2>
            <p>
              {isEditMode
                ? "Update task assignment, deadline and progress."
                : "Create a new task and assign it to an employee."}
            </p>
          </div>

          <button
            className="secondary-action-btn"
            onClick={() => navigate("/tasks")}
          >
            Back to Tasks
          </button>
        </section>

        <section className="form-card">
          {error && <div className="error-box">{error}</div>}

          <form className="employee-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Design Dashboard UI"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Assign To</label>
                <select
                  name="assigned_to"
                  value={formData.assigned_to}
                  onChange={handleChange}
                >
                  <option value="">Unassigned</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name} - {employee.department || "No Department"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Priority</label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="todo">Todo</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Deadline</label>
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group form-group-full">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Write task description..."
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                ></textarea>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-action-btn"
                onClick={() => navigate("/tasks")}
              >
                Cancel
              </button>

              <button type="submit" className="primary-action-btn">
                {loading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Task"
                  : "Add Task"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default TaskForm;