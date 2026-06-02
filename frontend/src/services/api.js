//Import axios for API calls
import axios from "axios";

//Create axios instance with backend base URL
const api = axios.create({
    baseURL: "http://localhost:5000/api",
});

// Before every request, check if token exists
// If token exists, send it in Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;