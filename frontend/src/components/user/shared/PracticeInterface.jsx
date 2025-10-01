import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { predictGesture } from '../../../api/backend';  // ESTA RUTA ESTÁ CORRECTA
import './PracticeInterface.css';

// ... el resto del código permanece igual ...
const PracticeInterface = ({
  title,
  currentItem,
  items,
  currentIndex,
  onItemChange,
  unlockedItems,
  onPrediction,
  instruction,
  showAnswer = false,
  correctAnswer = '',
  progressData = {},
  customFeedback = null
}) => {
  const navigate = useNavigate();
  
  // Refs para MediaPipe
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);
  
  // Estados
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isPredicting, setIsPredicting] = useState(false);
  const [isCorrect, setIsCorrect] = useState(null);
  const [confidence, setConfidence] = useState(0);
  const [mediaPipeLoaded, setMediaPipeLoaded] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');
  const [currentPrediction, setCurrentPrediction] = useState('');

  // Ref para evitar stale closures
  const isPredictingRef = useRef(false);
  useEffect(() => { isPredictingRef.current = isPredicting; }, [isPredicting]);

  // Cargar MediaPipe
  useEffect(() => {
    const checkMediaPipe = () => {
      if (window.Hands && window.Camera && window.drawConnectors && window.drawLandmarks) {
        setMediaPipeLoaded(true);
        setDebugInfo('MediaPipe cargado - Listo para activar cámara');
      } else {
        setTimeout(checkMediaPipe, 100);
      }
    };
    checkMediaPipe();
  }, []);

  // Inicializar MediaPipe Hands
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
          
          // Procesar para predicción si está activo
          if (isPredictingRef.current) {
            processLandmarksForPrediction(handLandmarks);
          }
        }
      });

      return hands;
    } catch (err) {
      console.error('Error MediaPipe:', err);
      setDebugInfo('❌ Error inicializando MediaPipe');
      return null;
    }
  }, []);

  // Iniciar cámara
  const startCamera = useCallback(async () => {
    if (!mediaPipeLoaded) {
      setDebugInfo('⚠️ Esperando que MediaPipe se cargue...');
      return;
    }

    try {
      // Limpiar recursos anteriores
      if (cameraRef.current) {
        try { cameraRef.current.stop(); } catch(e){}
        cameraRef.current = null;
      }

      const hands = initializeMediaPipe();
      if (!hands) return;
      handsRef.current = hands;

      // Configurar canvas
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = 640;
        canvas.height = 480;
      }

      // Iniciar cámara MediaPipe
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          try {
            await handsRef.current.send({ image: videoRef.current });
          } catch (e) {
            console.warn('Error enviando frame a MediaPipe:', e);
          }
        },
        width: 640,
        height: 480,
      });

      await camera.start();
      cameraRef.current = camera;
      setIsCameraActive(true);
      setDebugInfo('✅ Cámara activa - Listo para practicar');
    } catch (error) {
      console.error('Error iniciando cámara:', error);
      setDebugInfo('❌ Error al activar la cámara');
    }
  }, [initializeMediaPipe, mediaPipeLoaded]);

  // Detener cámara
  const stopCamera = useCallback(() => {
    try {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
    } catch (e) {
      console.warn('Error deteniendo cámara:', e);
    }

    if (handsRef.current && typeof handsRef.current.close === 'function') {
      try { handsRef.current.close(); } catch (e) {}
      handsRef.current = null;
    }

    setIsCameraActive(false);
    setIsPredicting(false);
    isPredictingRef.current = false;
    setDebugInfo('Cámara desactivada');
  }, []);

  // Procesar landmarks para predicción
  const processLandmarksForPrediction = async (landmarks) => {
    try {
      const flatLandmarks = [];
      landmarks.forEach(landmark => {
        flatLandmarks.push(landmark.x, landmark.y, landmark.z);
      });

      if (flatLandmarks.length !== 63) {
        console.warn(`Se esperaban 63 valores, se obtuvieron ${flatLandmarks.length}`);
        return;
      }

      const framesData = [flatLandmarks];
      const response = await predictGesture(framesData, 'sklearn');

      if (response.data.error) {
        setDebugInfo(`ERROR: ${response.data.error}`);
      } else {
        const { prediction, confidence: conf } = response.data;
        setCurrentPrediction(prediction);
        setConfidence(conf);
        
        const correct = onPrediction(prediction, conf);
        setIsCorrect(correct);

        if (correct) {
          setDebugInfo(`✅ Correcto! Confianza: ${(conf * 100).toFixed(1)}%`);
        } else {
          setDebugInfo(`❌ Incorrecto. Mostraste: ${prediction}. Confianza: ${(conf * 100).toFixed(1)}%`);
        }
      }
    } catch (error) {
      console.error("Error en predicción:", error);
      setDebugInfo(`Error de conexión: ${error.message}`);
    }
  };

  // Alternar predicción
  const togglePrediction = async () => {
    if (!isCameraActive && !isPredicting) {
      await startCamera();
    }
    
    const next = !isPredicting;
    setIsPredicting(next);
    isPredictingRef.current = next;

    if (!next) {
      setDebugInfo("Identificación pausada");
      setIsCorrect(null);
    } else {
      setDebugInfo("Identificando... muestra la seña a la cámara");
    }
  };

  // Limpieza al desmontar
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="practice-interface">
      <header className="practice-header">
        <h1>{title}</h1>
        <button onClick={() => navigate('/user')} className="back-btn">
          ← Volver al Dashboard
        </button>
      </header>

      <div className="practice-content">
        <div className="exercise-info">
          <h2>{instruction}</h2>
          {showAnswer && (
            <p className="correct-answer">Respuesta correcta: {correctAnswer}</p>
          )}
        </div>

        <div className="main-practice-section">
          <div className="camera-section">
            <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
            <canvas ref={canvasRef} className="camera-canvas" />
            
            <div className="camera-controls">
              {!isCameraActive ? (
                <button className="start-button" onClick={startCamera}>
                  📷 Encender Cámara
                </button>
              ) : (
                <button className="stop-button" onClick={stopCamera}>
                  📷 Apagar Cámara
                </button>
              )}

              <button 
                className={`predict-button ${isPredicting ? 'stop' : 'start'}`}
                onClick={togglePrediction}
                disabled={!isCameraActive && !isPredicting}
              >
                {isPredicting ? '⏸️ Pausar' : '🎯 Comenzar Identificación'}
              </button>
            </div>

            {(isCorrect !== null || customFeedback) && (
              <div className={`feedback ${isCorrect ? 'correct' : 'incorrect'}`}>
                {customFeedback || (
                  <>
                    {isCorrect ? '✓ Correcto!' : '✗ Intenta de nuevo'}
                    <span>Confianza: {(confidence * 100).toFixed(1)}%</span>
                    {!isCorrect && currentPrediction && (
                      <span>Mostraste: {currentPrediction}</span>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="progress-section">
            <div className="progress-indicator">
              <h3>Progreso</h3>
              {items.map((item, index) => (
                <div
                  key={index}
                  className={`progress-item ${
                    index === currentIndex ? 'current' : 
                    unlockedItems.includes(index) ? 'unlocked' : 'locked'
                  }`}
                  onClick={() => unlockedItems.includes(index) && onItemChange(index)}
                >
                  <div className="item-label">{item}</div>
                  {progressData[item] && (
                    <div className="item-progress">
                      <div 
                        className="progress-bar" 
                        style={{ width: `${progressData[item]}%` }}
                      />
                      <span>{Math.round(progressData[item])}%</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {debugInfo && (
          <div className="debug-info">
            <strong>Estado:</strong> {debugInfo}
          </div>
        )}
      </div>
    </div>
  );
};

export default PracticeInterface;