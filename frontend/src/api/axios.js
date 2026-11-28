import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://complain-management-system-liard.vercel.app/api",
});

// sessionStorage = har browser tab ka apna alag login
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("scms_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("scms_token");
      sessionStorage.removeItem("scms_user");
    }
    return Promise.reject(error);
  }
);

export default api;
