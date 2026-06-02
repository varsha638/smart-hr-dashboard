import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function LeaveForm() {
  const navigate = useNavigate();

  // Logged-in user
  const user = JSON.parse(localStorage.getItem("user"));

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    employee_id: user?.role === "employee" ? user.employee_id : "",
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
    status: "pending",
  });

  // Load employees for dropdown - admin only needs this
  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data.employees);
    } catch (err) {
      setError("Failed to load employees.");
    }
  };

  useEffect(() => {
    if (user?.role !== "employee") {
      fetchEmployees();
    }
  }, []);

  // Update input values
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit leave request
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        employee_id:
          user?.role === "employee"
            ? Number(user.employee_id)
            : Number(formData.employee_id),
        status: "pending",
      };

      await api.post("/leaves", payload);

      navigate("/leaves");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while applying leave."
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
            <h2>Apply Leave</h2>
            <p>
              {user?.role === "employee"
                ? "Submit a leave request for yourself."
                : "Submit a new leave request for an employee."}
            </p>
          </div>

          <button
            className="secondary-action-btn"
            onClick={() => navigate("/leaves")}
          >
            Back to Leaves
          </button>
        </section>

        <section className="form-card">
          {error && <div className="error-box">{error}</div>}

          <form className="employee-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Admin can choose employee. Employee is fixed to self. */}
              {user?.role !== "employee" ? (
                <div className="form-group">
                  <label>Employee *</label>
                  <select
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Employee</option>
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name} - {employee.department || "No Department"}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="form-group">
                  <label>Employee</label>
                  <input
                    type="text"
                    value={user?.name || "Logged-in Employee"}
                    disabled
                  />
                </div>
              )}

              <div className="form-group">
                <label>Leave Type *</label>
                <select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Leave Type</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Paid Leave">Paid Leave</option>
                  <option value="Emergency Leave">Emergency Leave</option>
                  <option value="Work From Home">Work From Home</option>
                </select>
              </div>

              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>End Date *</label>
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group form-group-full">
                <label>Reason</label>
                <textarea
                  name="reason"
                  placeholder="Enter reason for leave..."
                  value={formData.reason}
                  onChange={handleChange}
                  rows="5"
                ></textarea>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-action-btn"
                onClick={() => navigate("/leaves")}
              >
                Cancel
              </button>

              <button type="submit" className="primary-action-btn">
                {loading ? "Submitting..." : "Apply Leave"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default LeaveForm;