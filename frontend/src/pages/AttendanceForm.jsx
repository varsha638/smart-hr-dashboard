import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function AttendanceForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  // If id exists, this page is edit mode
  const isEditMode = Boolean(id);

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    employee_id: "",
    attendance_date: "",
    status: "present",
    check_in: "",
    check_out: "",
  });

  // Fetch employees for dropdown
  const fetchEmployees = async () => {
    try {
      const response = await api.get("/employees");
      setEmployees(response.data.employees);
    } catch (err) {
      setError("Failed to load employees.");
    }
  };

  // Fetch single attendance record for edit mode
  const fetchAttendanceById = async () => {
    if (!isEditMode) return;

    try {
      setLoading(true);

      const response = await api.get(`/attendance/${id}`);
      const attendance = response.data.attendance;

      setFormData({
        employee_id: attendance.employee_id || "",
        attendance_date: attendance.attendance_date
          ? attendance.attendance_date.split("T")[0]
          : "",
        status: attendance.status || "present",
        check_in: attendance.check_in || "",
        check_out: attendance.check_out || "",
      });
    } catch (err) {
      setError("Failed to load attendance details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchAttendanceById();
  }, [id]);

  // Handle input/select change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit add/update attendance
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        employee_id: Number(formData.employee_id),
        check_in: formData.check_in || null,
        check_out: formData.check_out || null,
      };

      if (isEditMode) {
        await api.put(`/attendance/${id}`, payload);
      } else {
        await api.post("/attendance", payload);
      }

      navigate("/attendance");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong while saving attendance."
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
            <h2>{isEditMode ? "Edit Attendance" : "Mark Attendance"}</h2>
            <p>
              {isEditMode
                ? "Update employee attendance status and timing."
                : "Mark daily attendance for an employee."}
            </p>
          </div>

          <button
            className="secondary-action-btn"
            onClick={() => navigate("/attendance")}
          >
            Back to Attendance
          </button>
        </section>

        <section className="form-card">
          {error && <div className="error-box">{error}</div>}

          <form className="employee-form" onSubmit={handleSubmit}>
            <div className="form-grid">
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

              <div className="form-group">
                <label>Attendance Date *</label>
                <input
                  type="date"
                  name="attendance_date"
                  value={formData.attendance_date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                </select>
              </div>

              <div className="form-group">
                <label>Check In</label>
                <input
                  type="time"
                  name="check_in"
                  value={formData.check_in}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Check Out</label>
                <input
                  type="time"
                  name="check_out"
                  value={formData.check_out}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-action-btn"
                onClick={() => navigate("/attendance")}
              >
                Cancel
              </button>

              <button type="submit" className="primary-action-btn">
                {loading
                  ? "Saving..."
                  : isEditMode
                  ? "Update Attendance"
                  : "Mark Attendance"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}

export default AttendanceForm;