// src/components/admin/AdminPanel.jsx
import React, { useEffect, useState } from "react";
import {
  getModelsStatus,
  setActiveModel,
  getActiveModel,
  uploadModel,
  listUsers,
  setUserRole,
} from "../../api/backend";
import "../styles/AdminPanel.css";

function AdminPanel() {
  const [modelsStatus, setModelsStatus] = useState({});
  const [activeModel, setActiveModelState] = useState(null);
  const [users, setUsers] = useState([]);
  const [uploading, setUploading] = useState(false);

  // Cargar estado inicial
  useEffect(() => {
    fetchModels();
    fetchActiveModel();
    fetchUsers();
  }, []);

  const fetchModels = async () => {
    const res = await getModelsStatus();
    setModelsStatus(res.data);
  };

  const fetchActiveModel = async () => {
    const res = await getActiveModel();
    setActiveModelState(res.data.active_model);
  };

  const fetchUsers = async () => {
    const res = await listUsers();
    setUsers(res.data.users);
  };

  // Cambiar modelo activo
  const handleSetModel = async (framework) => {
    await setActiveModel(framework);
    fetchActiveModel();
    alert(`Modelo activo cambiado a: ${framework}`);
  };

  // Subir modelo
  const handleUploadModel = async (framework, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      await uploadModel(framework, formData);
      alert(`Modelo ${framework} subido con éxito`);
      fetchModels();
    } catch (err) {
      alert("Error al subir modelo");
    } finally {
      setUploading(false);
    }
  };

  // Cambiar rol de usuario
  const handleSetRole = async (username, role) => {
    await setUserRole(username, role);
    fetchUsers();
    alert(`Rol de ${username} cambiado a ${role}`);
  };

  return (
    <div className="admin-panel">
      <h1>⚙️ Panel de Administración</h1>

      {/* ================== MODELOS ================== */}
      <div className="admin-section">
        <h2>📦 Gestión de Modelos</h2>
        <p>
          Modelo activo: <b>{activeModel || "Ninguno"}</b>
        </p>

        <div className="mt-3">
          <button
            className="admin-btn primary"
            onClick={() => handleSetModel("sklearn")}
            disabled={!modelsStatus.sklearn_available}
          >
            Usar Sklearn
          </button>
          <button
            className="admin-btn success"
            onClick={() => handleSetModel("keras")}
            disabled={!modelsStatus.keras_available}
          >
            Usar Keras
          </button>
        </div>

        {/* Subir modelos */}
        <div className="mt-4">
          <label className="block mb-1">Subir modelo Sklearn (.pkl):</label>
          <input
            type="file"
            accept=".pkl"
            onChange={(e) => handleUploadModel("sklearn", e)}
          />

          <label className="block mt-3 mb-1">Subir modelo Keras (.h5):</label>
          <input
            type="file"
            accept=".h5"
            onChange={(e) => handleUploadModel("keras", e)}
          />
        </div>
        {uploading && <p className="text-sm text-gray-500">⏳ Subiendo...</p>}
      </div>

      {/* ================== USUARIOS ================== */}
      <div className="admin-section">
        <h2>👤 Gestión de Usuarios</h2>
        <table>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.role}</td>
                <td>
                  <button
                    className="admin-btn primary"
                    onClick={() => handleSetRole(u.username, "admin")}
                  >
                    Hacer Admin
                  </button>
                  <button
                    className="admin-btn secondary"
                    onClick={() => handleSetRole(u.username, "user")}
                  >
                    Hacer Usuario
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminPanel;


