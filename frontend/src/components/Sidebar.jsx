import {
  LayoutDashboard,
  Users,
  CheckSquare,
  CalendarDays,
  Clock,
  BarChart3,
  LogOut,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));

  const adminMenuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    { name: "Employees", path: "/employees", icon: <Users size={20} /> },
    { name: "Tasks", path: "/tasks", icon: <CheckSquare size={20} /> },
    { name: "Leaves", path: "/leaves", icon: <CalendarDays size={20} /> },
    { name: "Attendance", path: "/attendance", icon: <Clock size={20} /> },
    { name: "Reports", path: "/reports", icon: <BarChart3 size={20} /> },
  ];

  const employeeMenuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    { name: "My Tasks", path: "/tasks", icon: <CheckSquare size={20} /> },
    { name: "My Leaves", path: "/leaves", icon: <CalendarDays size={20} /> },
    { name: "My Attendance", path: "/attendance", icon: <Clock size={20} /> },
  ];

  const menuItems =
    user?.role === "employee" ? employeeMenuItems : adminMenuItems;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">S</div>
        <div>
          <h2>Smart HR</h2>
          <p>Workforce Suite</p>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.name}
            className={`sidebar-link ${
              location.pathname === item.path ? "active" : ""
            }`}
            onClick={() => navigate(item.path)}
          >
            {item.icon}
            <span>{item.name}</span>
          </button>
        ))}
      </nav>

      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </aside>
  );
}

export default Sidebar;