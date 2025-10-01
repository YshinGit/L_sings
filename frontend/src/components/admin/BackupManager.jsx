import React, { useState, useEffect } from "react";
import { 
  downloadBackup,
  downloadModelSklearn,
  downloadModelKeras,
  downloadAllModels,
  getModelsStatus
} from "../../api/backend";
import "../styles/BackupManager.css";

const BackupManager = () => {
  const [modelsStatus, setModelsStatus] = useState({
    sklearn_available: false,
    keras_available: false
  });
  const [isLoading, setIsLoading] = useState(false);

  // Verificar estado de los modelos al cargar el componente
  useEffect(() => {
    checkModelsStatus();
  }, []);

  const checkModelsStatus = async () => {
    try {
      const res = await getModelsStatus();
      setModelsStatus(res.data);
    } catch (err) {
      console.error("Error verificando estado de modelos:", err);
    }
  };

  // 🔹 Descargar Backup de Capturas
  const handleDownloadBackup = async () => {
    setIsLoading(true);
    try {
      const response = await downloadBackup();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'captures_backup.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();
      alert("✅ Backup de capturas descargado exitosamente");
    } catch (err) {
      console.error(err);
      alert("❌ Error descargando backup de capturas");
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Descargar Modelo SKLearn
  const handleDownloadSklearnModel = async () => {
    setIsLoading(true);
    try {
      const response = await downloadModelSklearn();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'model_sklearn.pkl');
      document.body.appendChild(link);
      link.click();
      link.remove();
      alert("✅ Modelo SKLearn descargado exitosamente");
    } catch (err) {
      console.error(err);
      alert("❌ Error descargando modelo SKLearn");
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Descargar Modelo Keras
  const handleDownloadKerasModel = async () => {
    setIsLoading(true);
    try {
      const response = await downloadModelKeras();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'model_keras.h5');
      document.body.appendChild(link);
      link.click();
      link.remove();
      alert("✅ Modelo Keras descargado exitosamente");
    } catch (err) {
      console.error(err);
      alert("❌ Error descargando modelo Keras");
    } finally {
      setIsLoading(false);
    }
  };

  // 🔹 Descargar Todos los Modelos
  const handleDownloadAllModels = async () => {
    setIsLoading(true);
    try {
      const response = await downloadAllModels();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'all_models_backup.zip');
      document.body.appendChild(link);
      link.click();
      link.remove();
      alert("✅ Todos los modelos descargados exitosamente");
    } catch (err) {
      console.error(err);
      alert("❌ Error descargando modelos");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="backup-manager-container">
      <h2>💾 Gestión de Backups y Modelos</h2>
      
      <div className="status-section">
        <h3>📊 Estado de los Modelos</h3>
        <div className="status-grid">
          <div className={`status-item ${modelsStatus.sklearn_available ? 'available' : 'unavailable'}`}>
            <span className="status-icon">
              {modelsStatus.sklearn_available ? '✅' : '❌'}
            </span>
            <span className="status-text">
              Modelo SKLearn: {modelsStatus.sklearn_available ? 'Disponible' : 'No disponible'}
            </span>
          </div>
          <div className={`status-item ${modelsStatus.keras_available ? 'available' : 'unavailable'}`}>
            <span className="status-icon">
              {modelsStatus.keras_available ? '✅' : '❌'}
            </span>
            <span className="status-text">
              Modelo Keras: {modelsStatus.keras_available ? 'Disponible' : 'No disponible'}
            </span>
          </div>
        </div>
        <button 
          className="refresh-button"
          onClick={checkModelsStatus}
          disabled={isLoading}
        >
          🔄 Actualizar Estado
        </button>
      </div>

      <div className="downloads-section">
        <h3>📥 Descargas</h3>
        
        <div className="download-grid">
          {/* Backup de capturas */}
          <div className="download-card">
            <div className="card-icon">📁</div>
            <h4>Datos de Capturas</h4>
            <p>Descarga todos los datos de entrenamiento guardados</p>
            <button 
              className="download-button captures-button"
              onClick={handleDownloadBackup}
              disabled={isLoading}
            >
              {isLoading ? "⏳ Descargando..." : "📥 Descargar Capturas"}
            </button>
          </div>

          {/* Modelos individuales */}
          <div className="download-card">
            <div className="card-icon">🤖</div>
            <h4>Modelo SKLearn</h4>
            <p>Modelo entrenado con Random Forest</p>
            <button 
              className="download-button sklearn-download"
              onClick={handleDownloadSklearnModel}
              disabled={isLoading || !modelsStatus.sklearn_available}
            >
              {modelsStatus.sklearn_available ? 
                (isLoading ? "⏳ Descargando..." : "📥 Descargar SKLearn") : 
                "❌ No disponible"}
            </button>
            <span className="model-status">
              {modelsStatus.sklearn_available ? "✅ Listo para descargar" : "Entrena el modelo primero"}
            </span>
          </div>

          <div className="download-card">
            <div className="card-icon">🧠</div>
            <h4>Modelo Keras</h4>
            <p>Modelo entrenado con Red Neuronal</p>
            <button 
              className="download-button keras-download"
              onClick={handleDownloadKerasModel}
              disabled={isLoading || !modelsStatus.keras_available}
            >
              {modelsStatus.keras_available ? 
                (isLoading ? "⏳ Descargando..." : "📥 Descargar Keras") : 
                "❌ No disponible"}
            </button>
            <span className="model-status">
              {modelsStatus.keras_available ? "✅ Listo para descargar" : "Entrena el modelo primero"}
            </span>
          </div>

          {/* Todos los modelos */}
          <div className="download-card">
            <div className="card-icon">📦</div>
            <h4>Paquete Completo</h4>
            <p>Todos los modelos en un solo archivo</p>
            <button 
              className="download-button all-models-button"
              onClick={handleDownloadAllModels}
              disabled={isLoading || (!modelsStatus.sklearn_available && !modelsStatus.keras_available)}
            >
              {isLoading ? "⏳ Descargando..." : "📥 Descargar Todo"}
            </button>
            <span className="model-status">
              {modelsStatus.sklearn_available && modelsStatus.keras_available 
                ? "✅ Ambos modelos incluidos" 
                : modelsStatus.sklearn_available || modelsStatus.keras_available 
                  ? `⚠️ Solo ${modelsStatus.sklearn_available ? 'SKLearn' : 'Keras'}` 
                  : "❌ No hay modelos disponibles"}
            </span>
          </div>
        </div>
      </div>

      <div className="info-section">
        <h4>💡 Información de Backups</h4>
        <div className="info-content">
          <p>Los backups te permiten:</p>
          <ul>
            <li>🔒 <strong>Preservar tus datos:</strong> Guarda tus capturas para entrenamientos futuros</li>
            <li>🚀 <strong>Usar modelos en producción:</strong> Descarga los modelos entrenados para implementar en otros sistemas</li>
            <li>🔄 <strong>Migrar entre equipos:</strong> Lleva tu trabajo a diferentes computadoras</li>
            <li>📈 <strong>Comparar versiones:</strong> Mantén diferentes versiones de tus modelos</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BackupManager;