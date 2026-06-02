import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  // Get token from browser localStorage
  const token = localStorage.getItem("token");

  // If token does not exist, send user back to login page
  if (!token) {
    return <Navigate to="/" replace />;
  }

  // If token exists, show the protected page
  return children;
}

export default ProtectedRoute;