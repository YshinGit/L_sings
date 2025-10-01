import React, { useState, useRef, useEffect, useCallback } from "react";
import { predictGesture, getModelsStatus } from "../../api/backend";
import "./PredictForm.css";

const PredictForm = () => {
  const [cameraActive, setCameraActive] = useState(false);
  const [selectedModel, setSelectedModel] = useState("sklearn");
  const [isPredicting, setIsPredicting] = useState(false);
  const [modelsStatus, setModelsStatus] = useState({
    sklearn_available: false,
    keras_available: false
  });
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.3);
  const [allPredictions, setAllPredictions] = useState({});
  const [landmarks, setLandmarks] = useState([]);
  const [debugInfo, setDebugInfo] = useState("");
  const [mediaPipeLoaded, setMediaPipeLoaded] = useState(false);
  const [backendStatus, setBackendStatus] = useState("Desconocido");
  
  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  const lastPredictionTime = useRef(0);

  // NEW: ref to avoid stale closures
  const isPredictingRef = useRef(false);

  // Sync ref when state changes
  useEffect(() => { isPredictingRef.current = isPredicting; }, [isPredicting]);

  // 🔹 SOLO VOCALES Y NÚMEROS
  const expectedGestures = [
    'A', 'E', 'I', 'O', 'U',
    '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'
  ];

  // 🔹 Verificar estado inicial
  useEffect(() => {
    checkBackendConnection();
    checkModelsStatus();
    checkMediaPipeLoaded();
    return () => {
      stopCamera();
    };
  }, []);

  const checkBackendConnection = async () => {
    try {
      const response = await fetch("http://localhost:8000/status");
      setBackendStatus(response.ok ? "Conectado" : "Error");
      setDebugInfo(response.ok ? "Backend conectado" : "Error en backend");
    } catch (error) {
      setBackendStatus("Desconectado");
      setDebugInfo("Backend no responde");
    }
  };

  const checkMediaPipeLoaded = () => {
    const check = () => {
      if (window.Hands && window.Camera) {
        setMediaPipeLoaded(true);
      } else {
        setTimeout(check, 400);
      }
    };
    check();
  };

  const checkModelsStatus = async () => {
    try {
      const res = await getModelsStatus();
      setModelsStatus(res.data);
      if (res.data.keras_available) setSelectedModel("keras");
    } catch (err) {
      console.error("Error verificando modelos:", err);
    }
  };

  // 🔹 Inicializar MediaPipe (NO depender de isPredicting en deps)
  const initializeMediaPipe = useCallback(() => {
    if (!window.Hands) return null;
    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });
      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5
      });

      hands.onResults((results) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (results.image) {
          ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
        }
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const handLandmarks = results.multiHandLandmarks[0];
          setLandmarks(handLandmarks);
          try {
            window.drawConnectors(ctx, handLandmarks, window.HAND_CONNECTIONS, { 
              color: '#00FF00', 
              lineWidth: 4 
            });
            window.drawLandmarks(ctx, handLandmarks, { 
              color: '#FF0000', 
              radius: 3 
            });
          } catch (e) {}
          // IMPORTANT: read current value from ref to avoid stale closure
          if (isPredictingRef.current && Date.now() - lastPredictionTime.current > 300) {
            processLandmarksForPrediction(handLandmarks);
          }
        } else {
          setLandmarks([]);
        }
      });
      return hands;
    } catch (err) {
      console.error('Error MediaPipe:', err);
      return null;
    }
  }, []); // no isPredicting dependency

  // 🔹 Iniciar cámara
  const startCamera = useCallback(async () => {
    if (!mediaPipeLoaded) return;
    try {
      if (cameraRef.current) {
        try { cameraRef.current.stop(); } catch(e){}
        cameraRef.current = null;
      }
      const hands = initializeMediaPipe();
      if (!hands) return;
      handsRef.current = hands;
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = 640;
        canvas.height = 480;
      }
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          try {
            await handsRef.current.send({ image: videoRef.current });
          } catch (e) {}
        },
        width: 640,
        height: 480,
      });
      await camera.start();
      cameraRef.current = camera;
      setCameraActive(true);
      setDebugInfo("Cámara activa - Mostrando identificación en tiempo real");
    } catch (error) {
      console.error('Error cámara:', error);
      setDebugInfo('Error con la cámara');
    }
  }, [initializeMediaPipe, mediaPipeLoaded]);

  // 🔹 Detener cámara
  const stopCamera = useCallback(() => {
    try {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
    } catch (e) {}
    if (handsRef.current && typeof handsRef.current.close === 'function') {
      try { handsRef.current.close(); } catch (e) {}
      handsRef.current = null;
    }
    setCameraActive(false);
    setIsPredicting(false);
    isPredictingRef.current = false;
    setAllPredictions({});
    setDebugInfo("Cámara desactivada");
  }, []);

  // 🔹 Procesar landmarks para identificación (optimizado: solo 1 frame)
  const processLandmarksForPrediction = async (landmarksArg) => {
    const now = Date.now();
    if (now - lastPredictionTime.current < 300) return;
    lastPredictionTime.current = now;

    try {
      const flatLandmarks = [];
      landmarksArg.forEach(landmark => {
        flatLandmarks.push(landmark.x, landmark.y, landmark.z);
      });

      if (flatLandmarks.length !== 63) {
        setDebugInfo(`Error: Se esperaban 63 valores, se obtuvieron ${flatLandmarks.length}`);
        return;
      }

      // enviar solo 1 frame real
      const framesData = [flatLandmarks];

      // optional: tiny log to debug network
      // console.debug('Enviando /predict', { framesData, framework: selectedModel });

      const response = await predictGesture(framesData, selectedModel);
      
      if (response.data.error) {
        setDebugInfo(`ERROR: ${response.data.error}`);
      } else if (response.data.all_predictions) {
        setAllPredictions(response.data.all_predictions);
        
        const topPrediction = Object.entries(response.data.all_predictions)
          .reduce((a, b) => a[1] > b[1] ? a : b, ['', 0]);
        
        setDebugInfo(`Identificando... Mayor similitud: ${topPrediction[0]} (${(topPrediction[1] * 100).toFixed(1)}%)`);
      } else {
        // Fallback si el backend no devuelve all_predictions
        setAllPredictions({
          [response.data.prediction]: response.data.confidence
        });
      }

    } catch (error) {
      console.error("Error en identificación:", error);
      setDebugInfo(`Error de conexión: ${error.message}`);
    }
  };

  // 🔹 Alternar identificación
  const togglePrediction = async () => {
    // if turning on and camera is off, start camera first
    if (!isPredicting && !cameraActive) {
      await startCamera();
    }
    const next = !isPredicting;
    setIsPredicting(next);
    isPredictingRef.current = next; // sync ref immediately

    if (!next) {
      setAllPredictions({});
      setDebugInfo("Identificación pausada");
    } else {
      setDebugInfo("Iniciando identificación en tiempo real...");
    }
  };

  // 🔹 Obtener color según confianza
  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.7) return "#28a745";
    if (confidence >= 0.4) return "#ffc107";
    if (confidence >= 0.2) return "#fd7e14";
    return "#dc3545";
  };

  // 🔹 Renderizar panel de identificación
  const renderIdentificationPanel = () => {
    return (
      <div className="identification-panel">
        <h3>Identificación en Tiempo Real</h3>
        <div className="gestures-grid">
          {expectedGestures.map(gesture => {
            const confidence = allPredictions[gesture] || 0;
            const isAboveThreshold = confidence >= confidenceThreshold;
            
            return (
              <div 
                key={gesture} 
                className={`gesture-item ${isAboveThreshold ? 'active' : ''}`}
                style={{
                  borderColor: getConfidenceColor(confidence),
                  backgroundColor: isAboveThreshold ? `rgba(40, 167, 69, ${confidence * 0.3})` : 'white'
                }}
              >
                <div className="gesture-label">{gesture}</div>
                <div className="confidence-bar-container">
                  <div 
                    className="confidence-bar"
                    style={{
                      width: `${confidence * 100}%`,
                      backgroundColor: getConfidenceColor(confidence)
                    }}
                  />
                </div>
                <div className="confidence-value">
                  {(confidence * 100).toFixed(1)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="predict-form-container">
      <h2>Identificación de Señas en Tiempo Real</h2>

      {/* Panel de diagnóstico mejorado */}
      <div className="diagnostic-panel">
        <h3>🔍 ESTADO DEL SISTEMA</h3>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px'}}>
          <div><strong>Backend:</strong> <span style={{color: backendStatus === 'Conectado' ? 'green' : 'red'}}>{backendStatus}</span></div>
          <div><strong>MediaPipe:</strong> <span style={{color: mediaPipeLoaded ? 'green' : 'orange'}}>{mediaPipeLoaded ? "✅ Cargado" : "🔄 Cargando..."}</span></div>
          <div><strong>Modelo SKLearn:</strong> <span style={{color: modelsStatus.sklearn_available ? 'green' : 'red'}}>{modelsStatus.sklearn_available ? "✅ Disponible" : "❌ No entrenado"}</span></div>
          <div><strong>Modelo Keras:</strong> <span style={{color: modelsStatus.keras_available ? 'green' : 'red'}}>{modelsStatus.keras_available ? "✅ Disponible" : "❌ No entrenado"}</span></div>
          <div><strong>Cámara:</strong> <span style={{color: cameraActive ? 'green' : 'red'}}>{cameraActive ? "✅ Activa" : "❌ Inactiva"}</span></div>
          <div><strong>Identificando:</strong> <span style={{color: isPredicting ? 'green' : 'gray'}}>{isPredicting ? "✅ Activado" : "⏸️ Pausado"}</span></div>
        </div>
      </div>

      {/* Panel de control */}
      <div className="control-panel">
        <div className="model-selector">
          <label>Modelo:</label>
          <select 
            value={selectedModel} 
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={isPredicting}
          >
            <option value="sklearn" disabled={!modelsStatus.sklearn_available}>
              SKLearn {!modelsStatus.sklearn_available && "(No entrenado)"}
            </option>
            <option value="keras" disabled={!modelsStatus.keras_available}>
              Keras {!modelsStatus.keras_available && "(No entrenado)"}
            </option>
          </select>
        </div>

        <div className="confidence-control">
          <label>Umbral: {(confidenceThreshold * 100).toFixed(0)}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={confidenceThreshold * 100}
            onChange={(e) => setConfidenceThreshold(parseInt(e.target.value) / 100)}
          />
        </div>

        <div className="camera-controls">
          {!cameraActive ? (
            <button className="start-button" onClick={startCamera}>
              Encender Cámara
            </button>
          ) : (
            <button className="stop-button" onClick={stopCamera}>
              Apagar Cámara
            </button>
          )}

          <button 
            className={`predict-button ${isPredicting ? 'stop' : 'start'}`}
            onClick={togglePrediction}
            disabled={!cameraActive && !isPredicting}
          >
            {isPredicting ? 'Pausar' : 'Comenzar Identificación'}
          </button>
        </div>
      </div>

      {/* Información de estado */}
      {debugInfo && (
        <div className="debug-info">
          <strong>Estado:</strong> {debugInfo}
        </div>
      )}

      {/* Sección principal con cámara y panel de identificación */}
      <div className="main-identification-section">
        <div className="camera-container">
          <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
          <canvas ref={canvasRef} className="camera-canvas" />
          
          {landmarks.length > 0 && (
            <div className="landmarks-info">
              <span>✋ Mano detectada</span>
            </div>
          )}

          {!cameraActive && (
            <div className="camera-off">
              <p>Cámara apagada - Haz clic en "Encender Cámara"</p>
            </div>
          )}
        </div>

        {/* Panel de identificación */}
        {renderIdentificationPanel()}
      </div>

      {/* Instrucciones */}
      <div className="instructions">
        <h4>¿Cómo funciona?</h4>
        <ol>
          <li><strong>Encender Cámara</strong> - Activa la cámara web</li>
          <li><strong>Comenzar Identificación</strong> - Inicia el reconocimiento en tiempo real</li>
          <li><strong>Realizar señas</strong> - Muestra las vocales (A,E,I,O,U) o números (0-9) a la cámara</li>
          <li><strong>Observar resultados</strong> - Los porcentajes muestran qué tan similar es tu seña a cada letra/número</li>
          <li><strong>Ajustar umbral</strong> - Filtra resultados con poca similitud</li>
        </ol>
        
        <div className="troubleshooting">
          <h5>🔧 Si no funciona:</h5>
          <ul>
            <li>Verifica que el backend esté ejecutándose en puerto 8000</li>
            <li>Asegúrate de haber entrenado los modelos con datos actualizados</li>
            <li>Comprueba que la cámara tenga buena iluminación</li>
            <li>Muestra solo una mano a la vez</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PredictForm;