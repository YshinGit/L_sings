import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { trainModelSklearn, trainModelKeras } from "../../api/backend";
import "../styles/TrainModel.css";

const TrainModel = () => {
  const [sklearnResult, setSklearnResult] = useState(null);
  const [kerasData, setKerasData] = useState([]);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [activeModel, setActiveModel] = useState("sklearn");
  
  // 🔹 Parámetros personalizables
  const [trainingParams, setTrainingParams] = useState({
    epochs: 50,
    batchSize: 16,
    validationSplit: 0.2
  });

  // 🔹 Entrenamiento con SKLearn
  const handleTrainSklearn = async () => {
    setIsTraining(true);
    setTrainingProgress(0);
    
    try {
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const res = await trainModelSklearn();
      
      clearInterval(progressInterval);
      setTrainingProgress(100);
      setSklearnResult(res.data);
      
      setTimeout(() => {
        setTrainingProgress(0);
        setIsTraining(false);
      }, 1000);
      
    } catch (err) {
      console.error(err);
      alert("❌ Error entrenando con SKLearn");
      setIsTraining(false);
      setTrainingProgress(0);
    }
  };

  // 🔹 Entrenamiento con Keras
  const handleTrainKeras = async () => {
    setKerasData([]);
    setIsTraining(true);
    setTrainingProgress(0);

    try {
      const totalEpochs = trainingParams.epochs;
      
      // Llamada real al backend con parámetros personalizados
      const res = await trainModelKeras(totalEpochs, trainingParams.batchSize);
      
      // Procesar datos reales del backend
      if (res.data.history) {
        const realHistory = res.data.history.loss.map((loss, index) => ({
          epoch: index + 1,
          loss: loss,
          accuracy: res.data.history.accuracy[index]
        }));
        setKerasData(realHistory);
      }

      setTrainingProgress(100);
      
      setTimeout(() => {
        setTrainingProgress(0);
        setIsTraining(false);
      }, 1000);

    } catch (err) {
      console.error(err);
      alert("❌ Error entrenando con Keras");
      setIsTraining(false);
      setTrainingProgress(0);
    }
  };

  // 🔹 Actualizar parámetros
  const handleParamChange = (param, value) => {
    setTrainingParams(prev => ({
      ...prev,
      [param]: value
    }));
  };

  return (
    <div className="train-model-container">
      <h2>🧠 Entrenamiento de Modelos</h2>

      {/* Barra de progreso */}
      {isTraining && (
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${trainingProgress}%` }}
            ></div>
          </div>
          <span className="progress-text">
            {trainingProgress.toFixed(0)}% completado
          </span>
        </div>
      )}

      {/* Selector de modelo */}
      <div className="model-selector">
        <button 
          className={`model-button ${activeModel === "sklearn" ? "active" : ""}`}
          onClick={() => setActiveModel("sklearn")}
          disabled={isTraining}
        >
          🤖 SKLearn
        </button>
        <button 
          className={`model-button ${activeModel === "keras" ? "active" : ""}`}
          onClick={() => setActiveModel("keras")}
          disabled={isTraining}
        >
          🧠 Keras
        </button>
      </div>

      {/* Contenido de SKLearn */}
      {activeModel === "sklearn" && (
        <div className="model-section">
          <div className="model-info">
            <h3>Modelo Random Forest (SKLearn)</h3>
            <p>Entrenamiento rápido con algoritmo de Random Forest. Ideal para pruebas rápidas y modelos básicos.</p>
            
            <div className="training-controls">
              <button 
                className="train-button sklearn-button"
                onClick={handleTrainSklearn} 
                disabled={isTraining}
              >
                {isTraining ? "🔄 Entrenando..." : "🚀 Entrenar SKLearn"}
              </button>
            </div>

            {sklearnResult && (
              <div className="results-container">
                <h4>✅ Resultados del Entrenamiento</h4>
                <div className="results-grid">
                  <div className="result-item">
                    <span className="result-label">Accuracy:</span>
                    <span className="result-value">{sklearnResult.accuracy}</span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Clases Entrenadas:</span>
                    <span className="result-value classes">
                      {sklearnResult.classes?.join(", ")}
                    </span>
                  </div>
                  <div className="result-item">
                    <span className="result-label">Mensaje:</span>
                    <span className="result-value">{sklearnResult.message}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contenido de Keras */}
      {activeModel === "keras" && (
        <div className="model-section">
          <div className="model-info">
            <h3>Red Neuronal (Keras/TensorFlow)</h3>
            <p>Entrenamiento profundo con red neuronal. Mayor precisión pero requiere más tiempo de cómputo.</p>
            
            {/* Parámetros personalizables */}
            <div className="training-params">
              <h4>⚙️ Parámetros de Entrenamiento</h4>
              <div className="params-grid">
                <div className="param-item">
                  <label htmlFor="epochs">Épocas:</label>
                  <input
                    id="epochs"
                    type="number"
                    min="10"
                    max="500"
                    value={trainingParams.epochs}
                    onChange={(e) => handleParamChange('epochs', parseInt(e.target.value))}
                    disabled={isTraining}
                  />
                  <span className="param-help">Más épocas = mayor precisión (pero más lento)</span>
                </div>
                
                <div className="param-item">
                  <label htmlFor="batchSize">Batch Size:</label>
                  <select
                    id="batchSize"
                    value={trainingParams.batchSize}
                    onChange={(e) => handleParamChange('batchSize', parseInt(e.target.value))}
                    disabled={isTraining}
                  >
                    <option value={8}>8</option>
                    <option value={16}>16</option>
                    <option value={32}>32</option>
                    <option value={64}>64</option>
                  </select>
                  <span className="param-help">Tamaño del lote de entrenamiento</span>
                </div>

                <div className="param-item">
                  <label htmlFor="validationSplit">Validation Split:</label>
                  <select
                    id="validationSplit"
                    value={trainingParams.validationSplit}
                    onChange={(e) => handleParamChange('validationSplit', parseFloat(e.target.value))}
                    disabled={isTraining}
                  >
                    <option value={0.1}>10%</option>
                    <option value={0.2}>20%</option>
                    <option value={0.3}>30%</option>
                  </select>
                  <span className="param-help">Porcentaje de datos para validación</span>
                </div>
              </div>
            </div>

            <div className="training-controls">
              <button 
                className="train-button keras-button"
                onClick={handleTrainKeras} 
                disabled={isTraining}
              >
                {isTraining ? "🔄 Entrenando..." : `🧠 Entrenar Keras (${trainingParams.epochs} épocas)`}
              </button>
            </div>

            {kerasData.length > 0 && (
              <div className="results-container">
                <h4>📊 Progreso del Entrenamiento</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={kerasData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="epoch" 
                      label={{ value: 'Época', position: 'insideBottom', offset: -5 }} 
                    />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="accuracy" 
                      stroke="#82ca9d" 
                      strokeWidth={2}
                      dot={{ fill: '#82ca9d' }}
                      name="Precisión"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="loss" 
                      stroke="#8884d8" 
                      strokeWidth={2}
                      dot={{ fill: '#8884d8' }}
                      name="Pérdida"
                    />
                  </LineChart>
                </ResponsiveContainer>
                
                <div className="final-metrics">
                  <div className="metric">
                    <span className="metric-label">Precisión Final:</span>
                    <span className="metric-value">
                      {kerasData.length > 0 ? kerasData[kerasData.length - 1].accuracy.toFixed(4) : 'N/A'}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Pérdida Final:</span>
                    <span className="metric-value">
                      {kerasData.length > 0 ? kerasData[kerasData.length - 1].loss.toFixed(4) : 'N/A'}
                    </span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Épocas:</span>
                    <span className="metric-value">
                      {trainingParams.epochs}
                    </span>
                  </div>
                </div>

                {/* Recomendaciones basadas en los resultados */}
                <div className="recommendations">
                  <h5>💡 Recomendaciones:</h5>
                  {kerasData.length > 0 && kerasData[kerasData.length - 1].accuracy < 0.98 && (
                    <div className="recommendation-list">
                      <p>Para mejorar la precisión:</p>
                      <ul>
                        <li>✅ Aumenta el número de épocas (prueba con 100-200)</li>
                        <li>✅ Agrega más datos de entrenamiento</li>
                        <li>✅ Prueba con un batch size más pequeño (8)</li>
                        <li>✅ Considera agregar más capas a la red neuronal</li>
                      </ul>
                    </div>
                  )}
                  {kerasData.length > 0 && kerasData[kerasData.length - 1].accuracy >= 0.98 && (
                    <div className="success-message">
                      <p>🎉 ¡Excelente precisión! El modelo está bien entrenado.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Información adicional */}
      <div className="info-section">
        <h4>💡 Guía de Entrenamiento</h4>
        <div className="info-grid">
          <div className="info-item">
            <strong>SKLearn (Random Forest):</strong> 
            <ul>
              <li>Rápido entrenamiento</li>
              <li>Ideal para prototipado</li>
              <li>Buen rendimiento con datos pequeños</li>
            </ul>
          </div>
          <div className="info-item">
            <strong>Keras (Red Neuronal):</strong>
            <ul>
              <li>Mayor precisión potencial</li>
              <li>Requiere más datos y tiempo</li>
              <li>Mejor para producción</li>
              <li>Puede sobreentrenar con datos insuficientes</li>
            </ul>
          </div>
          <div className="info-item">
            <strong>Mejores Prácticas:</strong>
            <ul>
              <li>Comienza con SKLearn para pruebas rápidas</li>
              <li>Usa Keras cuando tengas suficientes datos</li>
              <li>Monitorea el sobreentrenamiento</li>
              <li>Valida con datos no vistos</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainModel;

