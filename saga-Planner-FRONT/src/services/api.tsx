import axios from "axios";
import i18n from "../i18n";

//export const BASE_URL = "http://192.168.50.137:8090";
export const BASE_URL = "https://api.sagaplanner.com.br:8045";
//export const BASE_URL = "http://192.168.50.37:8090";
// export const BASE_URL = "http://localhost:5166";
const api = axios.create({
  baseURL: BASE_URL + "/api/",
  timeout: 10000,
});

// Interceptor para adicionar o Bearer Token e Accept-Language
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Adiciona Accept-Language para todas as requisições
    config.headers["Accept-Language"] = i18n?.language || "pt";

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
