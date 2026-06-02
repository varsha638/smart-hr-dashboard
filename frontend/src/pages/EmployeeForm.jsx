import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function EmployeeForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  // If id exists, page is edit mode. Otherwise add mode.
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    employee_code: "",
    name: "",
    email: "",
    phone: "",
    department: "",
    position: "",
    salary: "",
    status: "active",
    joining_date: "",
  });

  // Fetch single employee when editing
  useEffect(() => {
    const fetchEmployee = async () => {
      if (!isEditMode) return;

      try {
        setLoading(true);

        const response = await api.get(`/employees/${id}`);
        const employee = response.data.employee;

        setFormData({
          employee_code: employee.employee_code || "",
          name: employee.name || "",
          email: employee.email || "",
          phone: employee.phone || "",
          department: employee.department || "",
          position: employee.position || "",
          salary: employee.salary || "",
          status: employee.status || "active",
          joining_date: employee.joining_date
            ? employee.joining_date.split("T")[0]
            : "",
        });
      } catch (err) {
        setError("Failed to load employee details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployee();
  }, [id, isEditMode]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit add/update employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      if (isEditMode) {
        await api.put(`/employees/${id}`, formData);
      } else {
        await api.post("/employees", formData);
      }

      navigate("/employees");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please check the form."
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
            <h2>{isEditMode ? "Edit Employee" : "Add Employee"}</h2>
            <p>
              {isEditMode
                ? "Update employee profile and job details."
                : "Create a new employee record for the organization."}
            </p>
          </div>

          <button
            className="secondary-action-btn"
            onClick={() => navigate("/employees")}
          >
            Back to Employees
          </button>
        </section>

        <section className="form-card">
          {error && <div className="error-box">{error}</div>}

          <form className="employee-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Employee Code *</label>
                <input
                  type="text"
                  name="employee_code"
                  placeholder="EMP002"
                  value={formData.employee_code}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter employee name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  placeholder="employee@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  placeholder="9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option value="">Select Department</option>
                  <option value="Frontend">Frontend</option>
                  <option value="Backend">Backend</option>
                  <option value="UI/UX">UI/UX</option>
                  <option value="Testing">Testing</option>
                  <option value="HR">HR</option>
                  <option value="Marketing">Marketing</option>
                </select>
              </div>

              <div className="form-group">
                <label>Position</label>
                <input
                  type="text"
                  name="position"
                  placeholder="React Developer"
                  value={formData.position}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Salary</label>
                <input
                  type="number"
                  name="salary"
                  placeholder="45000"
                  value={formData.salary}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Joining Date</label>
                <input
                  type="date"
                  name="joining_date"
                  value={formData.joining_date}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-action-btn"
                onClick={() => navigate("/employees")}
              >
                Cancel
              </button>

              <button type="submit" className="primary-action-btn">
                {loading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Employee"
                  : "Add Employee"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default EmployeeForm;