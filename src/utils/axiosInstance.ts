import axios from "axios";
import { clearStoredAuth, isPublicPath } from "@/lib/auth";

// In dev, requests go through the Vite proxy (see vite.config.ts) so the
// deployed backend's CORS whitelist doesn't block localhost.
const API = axios.create({
  baseURL: import.meta.env.DEV && import.meta.env.VITE_API_URL
    ? '/api-proxy'
    : import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Allow cookies to be sent with requests
});

axios.defaults.withCredentials = true; // Set default for all axios requests

// Add token to headers for authenticated requests
API.interceptors.request.use((config) => {
  // ✅ Read token dynamically from localStorage on EVERY request
  let token: string | undefined;
  try {
    token = JSON.parse(localStorage.getItem('authUserData') || '{}')?.token;
  } catch {
    token = undefined;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 403 (invalid / expired token) globally
API.interceptors.response.use(
  (response) => response, // Return response if successful
  (error) => {
    if (error.response?.status === 403) {
      clearStoredAuth();
      // Public pages (landing, login, policies) keep working as a guest instead of
      // being force-reloaded to /login.
      if (!isPublicPath(window.location.pathname)) {
        console.error("Unauthorized access, redirecting to login...");
        window.location.href = "/login"; // Redirect to login page
      }
    }
    return Promise.reject(error); // Pass error for further handling
  }
);

export default API;
