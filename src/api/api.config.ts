import axios, { isAxiosError } from "axios";
import { borrarToken, EVENTO_SESION_EXPIRADA, leerToken } from "./token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = isAxiosError(error) && error.config?.url === "/auth/login";

    if (isAxiosError(error) && error.response?.status === 401 && !esLogin) {
      borrarToken();
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA));
    }

    return Promise.reject(error);
  },
);

export default api;
