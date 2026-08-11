import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

/**
 * Central axios instance. `withCredentials: true` is what lets the
 * browser send/receive the HTTP-only session cookie set by the API.
 * We never touch localStorage/sessionStorage for auth here.
 */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Normalize error messages so components can just read err.message.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.message || error.message || "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);
