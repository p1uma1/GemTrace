import axios from "axios";
import keycloak from "../auth/keycloak";

const api = axios.create({ baseURL: "/api" });

// Attach fresh access token to every request
api.interceptors.request.use(async (config) => {
  if (keycloak.isTokenExpired(10)) {
    await keycloak.updateToken(10);
  }
  if (keycloak.token) {
    config.headers.Authorization = `Bearer ${keycloak.token}`;
  }
  return config;
});

// Normalise error responses
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.error?.message || "An unexpected error occurred";
    return Promise.reject(new Error(msg));
  }
);

export default api;
