// One axios instance for the whole website. It adds the login token to every request.
import axios from "axios";
import i18n from "@/i18n/i18n";
import { authStorage } from "./auth.storage";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = authStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// The error text to show the user (the server sends { message })
export function errorMessage(error) {
  if (!error.response) return i18n.t("errors.network");
  return error.response.data?.message || i18n.t("errors.server");
}

// Full link of an uploaded file, e.g. "/uploads/123.pdf" -> "http://localhost:5000/uploads/123.pdf"
export function fileUrl(path) {
  return API_URL.replace(/\/api\/?$/, "") + path;
}

export default api;
