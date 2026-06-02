import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Pencil } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

function Employees() {
const navigate = useNavigate();
const [searchParams] = useSearchParams();
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch employees from backend
  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const response = await api.get("/employees");

      setEmployees(response.data.employees);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    } finally {
      setLoading(false);
    }
  };

  // Run once when page opens
  useEffect(() => {
    fetchEmployees();
  }, []);
useEffect(() => {
    const querySearch = searchParams.get("search") || "";
    setSearchTerm(querySearch);
  }, [searchParams]);
  // Delete employee
const handleDelete = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this employee?"
  );

  if (!confirmDelete) return;

  try {
    await api.delete(`/employees/${id}`);

    // Refresh employee list after delete
    fetchEmployees();
  } catch (error) {
    alert(error.response?.data?.message || "Failed to delete employee.");
  }
};
  // Filter employees by name, email, department, or position
  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.toLowerCase();

    return (
      employee.name?.toLowerCase().includes(search) ||
      employee.email?.toLowerCase().includes(search) ||
      employee.department?.toLowerCase().includes(search) ||
      employee.position?.toLowerCase().includes(search)
    );
  });

  // Format MySQL date into readable format
  const formatDate = (dateValue) => {
    if (!dateValue) return "-";

    return new Date(dateValue).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="page-header">
          <div>
            <h2>Employees</h2>
            <p>Manage employee records, roles and department details.</p>
          </div>

          <button className="primary-action-btn"
          onClick={() => navigate("/employees/add")}>
            <Plus size={18} />
            Add Employee
          </button>
        </section>

        <section className="table-card">
          <div className="table-toolbar">
            <div className="employee-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name, email, department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <span className="table-count">
              {filteredEmployees.length} employees
            </span>
          </div>

          {loading ? (
            <div className="empty-state">Loading employees...</div>
          ) : filteredEmployees.length === 0 ? (
            <div className="empty-state">No employees found.</div>
          ) : (
            <div className="responsive-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Code</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th>Salary</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-cell">
                          <div className="employee-avatar">
                            {employee.name?.charAt(0)}
                          </div>
                          <div>
                            <strong>{employee.name}</strong>
                            <span>{employee.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>{employee.employee_code}</td>
                      <td>{employee.department || "-"}</td>
                      <td>{employee.position || "-"}</td>
                      <td>{formatDate(employee.joining_date)}</td>

                      <td>
                        <span
                          className={`status-badge ${
                            employee.status === "active"
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {employee.status}
                        </span>
                      </td>

                      <td>₹{employee.salary}</td>

                      <td>
                        <div className="action-buttons">
                          <button className="icon-btn edit-btn"
                          onClick={() => navigate(`/employees/edit/${employee.id}`)}>
                            <Pencil size={16} />
                          </button>

                          <button className="icon-btn delete-btn"
                           onClick={() => handleDelete(employee.id)}>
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

export default Employees;