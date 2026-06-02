import { Bell, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const user = JSON.parse(localStorage.getItem("user"));

  const [globalSearch, setGlobalSearch] = useState("");

  // Decide where search should apply based on current page
  const getSearchPath = () => {
    if (location.pathname.startsWith("/employees")) return "/employees";
    if (location.pathname.startsWith("/tasks")) return "/tasks";
    if (location.pathname.startsWith("/leaves")) return "/leaves";
    if (location.pathname.startsWith("/attendance")) return "/attendance";

    // Default search target from dashboard
    return "/employees";
  };

  // Run search when Enter is pressed
  const handleSearchSubmit = (e) => {
    e.preventDefault();

    const searchText = globalSearch.trim();

    if (!searchText) return;

    const path = getSearchPath();

    navigate(`${path}?search=${encodeURIComponent(searchText)}`);
  };

  return (
    <header className="top-navbar">
      <div>
        <h1>Dashboard Overview</h1>
        <p>Welcome back, {user?.name}. Here is your HR summary.</p>
      </div>

      <div className="navbar-actions">
        <form className="search-box" onSubmit={handleSearchSubmit}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search employees, tasks..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
          />
        </form>

        <button className="notification-btn">
          <Bell size={20} />
        </button>

        <div className="user-pill">
          <div className="avatar">{user?.name?.charAt(0)}</div>
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;