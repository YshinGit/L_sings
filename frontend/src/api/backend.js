import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000", // URL del backend
});

// --- Usuarios ---
export const registerUser = (username, password) =>
  API.post("/register", null, { params: { username, password } });

export const loginUser = (username, password) =>
  API.post("/login", null, { params: { username, password } });

// --- Usuarios (gestión admin) ---
export const listUsers = () => API.get("/users");

export const setUserRole = (username, role) =>
  API.post("/users/set_role", null, { params: { username, role } });

// --- Estado del backend ---
export const getStatus = () => API.get("/status");

// --- Captura de datos ---
export const captureGesture = (label, frames_data) =>
  API.post("/capture", { label, frames_data });

export const deleteCapture = (filename) =>
  API.delete(`/capture/${filename}`);

export const listCaptures = () => API.get("/captures");

export const clearAllCaptures = () => API.delete("/captures/clear");

// --- Entrenamiento ---
export const trainModelSklearn = () =>
  API.post("/train/sklearn");

export const trainModelKeras = (
  epochs = 50,
  batch_size = 16,
  validation_split = 0.2
) =>
  API.post(
    `/train/keras?epochs=${epochs}&batch_size=${batch_size}&validation_split=${validation_split}`
  );

// --- Predicción ---
export const predictGesture = (frames_data, framework = "sklearn") =>
  API.post(`/predict?framework=${framework}`, { frames_data });

// --- Backup ---
export const downloadBackup = () =>
  API.get("/backup/download", { responseType: "blob" });

export const uploadBackup = (formData) =>
  API.post("/backup/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// --- Descarga de modelos entrenados ---
export const downloadModelSklearn = () =>
  API.get("/download/model/sklearn", { responseType: "blob" });

export const downloadModelKeras = () =>
  API.get("/download/model/keras", { responseType: "blob" });

export const downloadAllModels = () =>
  API.get("/download/models/all", { responseType: "blob" });

export const getModelsStatus = () => API.get("/models/status");

// --- NUEVO: Definir modelo activo ---
export const setActiveModel = (framework) =>
  API.post("/models/set_active", null, { params: { framework } });

export const getActiveModel = () => API.get("/models/get_active");

// --- NUEVO: Subir modelo entrenado ---
export const uploadModel = (framework, formData) =>
  API.post(`/upload/model/${framework}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export default API;


