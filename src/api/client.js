import axios from "axios";

/**
 * Instancia única de axios. La baseURL sale de la variable de entorno de Vite
 * (VITE_API_URL). Un interceptor añade el token JWT a cada petición.
 */
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000/api",
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("nidara_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default client;
