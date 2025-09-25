import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:8080", // adjust if needed
  // timeout: 10000,
});

instance.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, err => Promise.reject(err));

instance.interceptors.response.use(r => r, err => {
  // global 401 handling: auto logout (optional)
  if (err.response && err.response.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("id");
    // Optional: redirect to login
    // window.location.href = "/login";
  }
  return Promise.reject(err);
});

export default instance;
