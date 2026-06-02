import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  // Store form input values
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Store loading status
  const [loading, setLoading] = useState(false);

  // Store error message
  const [error, setError] = useState("");

  // Update input value when user types
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle login form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      // Send login request to backend
      const response = await api.post("/auth/login", formData);

      // Save token and user details in browser localStorage
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      // Redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      // Show backend error message if available
      setError(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="login-page">
    <div className="login-background-shape shape-one"></div>
    <div className="login-background-shape shape-two"></div>

    <div className="login-wrapper">
      <div className="login-left">
        <div className="brand-chip">HR SaaS Platform</div>
        <h1>Manage teams smarter with Smart HR.</h1>
        <p>
          Track employees, tasks, attendance, leaves and reports from one
          modern dashboard.
        </p>

        <div className="feature-list">
          <span>✓ Role-based access</span>
          <span>✓ Task and leave workflow</span>
          <span>✓ Analytics dashboard</span>
        </div>
      </div>

      <form className="login-card glass-card" onSubmit={handleSubmit}>
        <h2>Welcome Back</h2>
        <p>Login to continue to your dashboard</p>

        {error && <div className="error-box">{error}</div>}

        <div className="form-group">
          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter Your Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            name="password"
             placeholder="Enter Your Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login Securely"}
        </button>

        {/* <div className="demo-box">
          <strong>Demo Admin</strong>
          <span>Email: admin@smarthr.com</span>
          <span>Password: Admin@123</span>
        </div> */}
      </form>
    </div>
  </div>
);
    
}

export default Login;