import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const access = localStorage.getItem("fintrack_access");
  if (access) {
    config.headers.Authorization = `Bearer ${access}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const refresh = localStorage.getItem("fintrack_refresh");
    if (error.response?.status === 401 && refresh && !original._retry) {
      original._retry = true;
      const { data } = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, { refresh });
      localStorage.setItem("fintrack_access", data.access);
      original.headers.Authorization = `Bearer ${data.access}`;
      return api(original);
    }
    return Promise.reject(error);
  }
);

export default api;
