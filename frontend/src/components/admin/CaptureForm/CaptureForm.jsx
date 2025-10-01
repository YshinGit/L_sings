// src/components/admin/CaptureForm/CaptureForm.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { captureGesture, downloadBackup } from "../../../api/backend";
import GestureReference from './GestureReference/GestureReference';
import '../../styles/CaptureForm.css';

const CaptureForm = () => {
  // Refs MediaPipe / cámara
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const handsRef = useRef(null);
  const cameraRef = useRef(null);

  // Refs para evitar "stale closures"
  const isCapturingRef = useRef(false);
  const selectedLabelRef = useRef(null);

  // Estados
  const [selectedLabel, setSelectedLabel] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [status, setStatus] = useState('Haz clic en Activar para empezar');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [captureHistory, setCaptureHistory] = useState([]);
  const [completedLabels, setCompletedLabels] = useState([]);
  const [cameraError, setCameraError] = useState(false);
  const [framesCache, setFramesCache] = useState({});
  const [currentFrames, setCurrentFrames] = useState([]);
  const [mediaPipeLoaded, setMediaPipeLoaded] = useState(false);

  // Datos UI
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  const numbers = ['0','1','2','3','4','5','6','7','8','9'];
  const captureProgress = Math.round((currentFrames.length / 50) * 100);

  // Mantener refs sincronizadas con estado (evita stale closures)
  useEffect(() => { isCapturingRef.current = isCapturing; }, [isCapturing]);
  useEffect(() => { selectedLabelRef.current = selectedLabel; }, [selectedLabel]);

  // ------------------ comprobar que MediaPipe esté cargado ------------------
  useEffect(() => {
    const check = () => {
      if (window.Hands && window.Camera && window.drawConnectors && window.drawLandmarks && window.HAND_CONNECTIONS) {
        setMediaPipeLoaded(true);
        setStatus('MediaPipe cargado - activa la cámara');
      } else {
        setStatus('Esperando que MediaPipe se cargue...');
        setTimeout(check, 400);
      }
    };
    check();
  }, []);

  // ------------------ inicializar MediaPipe (corregido para usar refs) ------------------
  const initializeMediaPipe = useCallback(() => {
    if (!window.Hands) {
      setStatus('Error: MediaPipe Hands no disponible en window');
      setCameraError(true);
      return null;
    }

    try {
      const hands = new window.Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 0,
        minDetectionConfidence: 0.6,
        minTrackingConfidence: 0.4
      });

      // onResults: dibuja y captura frames usando refs (no estado directo)
      hands.onResults((results) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // limpiar y dibujar imagen
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (results.image) {
          ctx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
        }

        // si hay landmarks los dibujamos y opcionalmente guardamos
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks = results.multiHandLandmarks[0];

          // Dibujar conectores y landmarks con utilidades de MediaPipe
          try {
            window.drawConnectors?.(ctx, landmarks, window.HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 2 });
            window.drawLandmarks?.(ctx, landmarks, { color: '#FF0000', radius: 2 });
          } catch (e) {
            // no fatal
            console.warn('drawConnectors/drawLandmarks fallo:', e);
          }

          // Captura real de frames (21 puntos por frame)
          // USAR REFS para leer si estamos capturando y qué etiqueta
          if (isCapturingRef.current && selectedLabelRef.current) {
            // transformamos a [x,y,z] por punto
            const frameData = landmarks.map(p => [p.x, p.y, p.z]);

            // usamos la actualización funcional para currentFrames
            setCurrentFrames(prev => {
              const newFrames = [...prev, frameData];

              // guardamos en cache local de la etiqueta (temporal)
              setFramesCache(cache => ({ ...cache, [selectedLabelRef.current]: newFrames }));

              // si llegamos a 50 => enviamos (pasamos la etiqueta explícitamente)
              if (newFrames.length === 50) {
                // notar: pasamos el label actual desde la ref
                handleAutoSend(newFrames, selectedLabelRef.current);
                // devolvemos arreglo vacío para reiniciar el buffer visualmente
                return [];
              }

              return newFrames;
            });
          }
        }
      });

      return hands;
    } catch (err) {
      console.error('Error inicializando MediaPipe Hands:', err);
      setStatus('❌ Error inicializando MediaPipe');
      setCameraError(true);
      return null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // EMPTY deps: inicializamos handler que usará refs para estado dinámico

  // ------------------ startCamera (NO cambiar la cámara / MediaPipe que ya funciona) ------------------
  const startCamera = useCallback(async () => {
    if (!mediaPipeLoaded) {
      setStatus('⚠️ Esperando MediaPipe (no intentes activar aún)');
      return;
    }

    try {
      setStatus('Solicitando cámara...');
      // Si había stream/camera, limpiar primero
      if (cameraRef.current) {
        try { cameraRef.current.stop(); } catch(e){/* no crítico */ }
        cameraRef.current = null;
      }

      // Inicializar instancia de Hands (vuelve a crear para asegurar contexto)
      const hands = initializeMediaPipe();
      if (!hands) return;
      handsRef.current = hands;

      // Crear la camera de MediaPipe usando el video ref (esto es lo que funcionaba en tu versión antigua)
      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          try {
            await handsRef.current.send({ image: videoRef.current });
          } catch (e) {
            // si falla un frame, no rompes todo
            console.warn('hands.send fallo en frame:', e);
          }
        },
        width: 640,
        height: 480,
      });

      // start() es async
      await camera.start();
      cameraRef.current = camera;

      setIsCameraActive(true);
      setCameraError(false);
      setStatus('✅ Cámara activa - Selecciona una vocal o número');
    } catch (error) {
      console.error('Error startCamera:', error);
      setStatus('❌ Error con la cámara: ' + (error?.message || error));
      setCameraError(true);
    }
  }, [initializeMediaPipe, mediaPipeLoaded]);

  // ------------------ detener cámara (mantener como en tu versión buena) ------------------
  const stopCamera = useCallback(() => {
    try {
      if (cameraRef.current) {
        cameraRef.current.stop();
        cameraRef.current = null;
      }
    } catch (e) {
      console.warn('stopCamera error:', e);
    }

    // limpiar MediaPipe (si quieres liberar)
    if (handsRef.current && typeof handsRef.current.close === 'function') {
      try { handsRef.current.close(); } catch (e) { /* no crítico */ }
      handsRef.current = null;
    }

    setIsCameraActive(false);
    setIsCapturing(false);
    setStatus('Cámara desactivada');
  }, []);

  // limpiar al desmontar
  useEffect(() => {
    return () => {
      try { cameraRef.current?.stop(); } catch(e){/* ignore */ }
      if (handsRef.current && typeof handsRef.current.close === 'function') {
        try { handsRef.current.close(); } catch(e) {}
      }
    };
  }, []);

  // ------------------ envío real al backend cuando lleguen 50 frames ------------------
  // Ahora acepta "label" para evitar depender del estado dentro del handler
  const handleAutoSend = async (framesToSend, label) => {
    // bloquear captura mientras enviamos (evita duplicados)
    setIsCapturing(false); // esto también actualizará isCapturingRef en el useEffect arriba
    setStatus(`📤 Enviando ${label} al servidor...`);

    try {
      // Llamada real al backend (usa tu api wrapper)
      // captureGesture(label, frames) — asumo que tu wrapper envía body { label, frames_data }
      const response = await captureGesture(label, framesToSend);

      // Actualizar historial / labels completadas
      setCaptureHistory(prev => [{
        label,
        file: response.data?.file || `gesture_${label}.json`,
        timestamp: new Date().toLocaleString(),
        frames: framesToSend.length
      }, ...prev.slice(0, 4)]);

      setCompletedLabels(prev => [...new Set([...prev, label])]);

      // limpiar cache para esa etiqueta y frames locales
      setFramesCache(prev => {
        const copy = { ...prev };
        delete copy[label];
        return copy;
      });
      setCurrentFrames([]);
      setStatus(`✅ ${label} capturado correctamente`);
    } catch (error) {
      console.error('Error enviando frames al backend:', error);
      setStatus('❌ Error al enviar. Los frames se mantienen en cache.');
      // deja currentFrames y framesCache intactos para reintentar
    }
  };

  // ------------------ resto de funciones (igual que tu código) ------------------
  const handleLabelSelect = (label) => {
    if (isCapturingRef.current) {
      setStatus('⚠️ Termina la captura actual antes de cambiar');
      return;
    }
    setSelectedLabel(label);
    selectedLabelRef.current = label; // sincronizar inmediatamente
    const cachedFrames = framesCache[label] || [];
    setCurrentFrames(cachedFrames);
    setStatus(cachedFrames.length > 0
      ? `Seleccionado: ${label} - ${cachedFrames.length}/50 frames`
      : `Seleccionado: ${label} - Listo para capturar`);
  };

  const toggleCapture = () => {
    if (!selectedLabelRef.current) {
      setStatus('⚠️ Primero selecciona una vocal o número');
      return;
    }
    if (!isCameraActive) {
      setStatus('⚠️ La cámara no está activa');
      return;
    }
    setIsCapturing(prev => {
      const next = !prev;
      // actualizar ref de inmediato para que onResults lo lea sin esperar render
      isCapturingRef.current = next;
      setStatus(next ? `🎥 Capturando ${selectedLabelRef.current}...` : `⏸️ Captura pausada - ${currentFrames.length}/50 frames`);
      return next;
    });
  };

  const resetCurrentCapture = () => {
    if (!selectedLabel) return;
    setCurrentFrames([]);
    setFramesCache(prev => {
      const copy = { ...prev };
      delete copy[selectedLabel];
      return copy;
    });
    setStatus(`🔄 Captura de ${selectedLabel} reiniciada`);
  };

  const clearAllCaptures = () => {
    setCurrentFrames([]);
    setFramesCache({});
    setCompletedLabels([]);
    setCaptureHistory([]);
    setStatus('🗑️ Todas las capturas borradas');
  };

  // ------------------ Backup desde backend (descarga /backup/download) ------------------
  const handleDownloadBackup = async () => {
    try {
      setStatus('💾 Descargando backup desde servidor...');
      const response = await downloadBackup(); // tu wrapper debe usar responseType: 'blob'
      // crear blob y forzar descarga
      const blob = new Blob([response.data], { type: response.headers['content-type'] || 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;

      // intentar obtener filename del header, si no usar default
      const disposition = response.headers?.['content-disposition'];
      let filename = 'sign_language_backup.zip';
      if (disposition) {
        const match = disposition.match(/filename="?(.+?)"?($|;)/);
        if (match) filename = match[1];
      }
      a.setAttribute('download', filename);
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      setStatus('✅ Backup descargado');
    } catch (error) {
      console.error('Error descargando backup:', error);
      setStatus('❌ Error en backup: ' + (error?.message || 'respuesta inválida'));
    }
  };

  // ------------------ finalizar sesión (mismo comportamiento que tenías) ------------------
  const handleFinalizeSession = () => {
    const total = vowels.length + numbers.length;
    const completed = completedLabels.length;
    if (completed === 0) {
      setStatus('ℹ️ No hay capturas completadas');
      return;
    }
    setStatus(completed === total
      ? `🎉 ¡Sesión completada! ${completed}/${total} elementos`
      : `📊 Sesión parcial: ${completed}/${total} elementos`
    );
  };

  // ------------------ JSX (mantén estilos y estructura que ya usabas) ------------------
  return (
    <div className="capture-form">
      <div className="form-header">
        <h1>Captura de Gestos</h1>
        <p>Selecciona una vocal o número y captura 50 frames para entrenar el modelo</p>
      </div>

      <div className="capture-container">
        <div className="camera-section">
          <div className="camera-preview">
            {/* Mantener video hidden; MediaPipe usa videoRef internamente */}
            <video ref={videoRef} style={{ display: 'none' }} playsInline muted />
            <canvas ref={canvasRef} width="640" height="480" className="camera-canvas" />
            <div className="camera-overlay">
              <div className={`capture-indicator ${isCapturing ? 'active' : ''} ${cameraError ? 'error' : ''}`}>
                {cameraError ? '🔴 Error' : isCapturing ? '🟢 Grabando' : isCameraActive ? '🟡 Listo' : '⏳ Inactivo'}
              </div>
              <div className="selected-label">
                {selectedLabel ? `Etiqueta: ${selectedLabel}` : 'Sin etiqueta'}
              </div>
            </div>
          </div>

          <div className="capture-controls-panel">
            <div className="progress-section">
              <div className="progress-header">
                <span className="progress-label">
                  {selectedLabel || 'Selecciona una etiqueta'}
                </span>
                <span className="progress-percentage">{captureProgress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${captureProgress}%` }} />
              </div>
              <div className="frames-counter">
                Frames: {currentFrames.length}/50
              </div>
            </div>

            <div className="camera-controls">
              <button onClick={toggleCapture} disabled={!selectedLabel || !isCameraActive} className={`capture-btn ${isCapturing ? 'capturing' : ''}`}>
                {isCapturing ? '⏸️ Pausar' : '⏺️ Iniciar'}
              </button>

              <button onClick={isCameraActive ? stopCamera : startCamera} className="camera-toggle-btn">
                {isCameraActive ? '📷 Desactivar' : '📷 Activar'}
              </button>

              <button onClick={resetCurrentCapture} disabled={!selectedLabel || currentFrames.length === 0} className="reset-btn">
                🔄 Reiniciar
              </button>
            </div>

            <div className="session-controls">
              <button onClick={handleFinalizeSession} disabled={completedLabels.length === 0} className="finalize-btn">✅ Finalizar</button>

              <button onClick={handleDownloadBackup} className="backup-btn">💾 Backup</button>

              <button onClick={clearAllCaptures} className="clear-all-btn">🗑️ Borrar Todo</button>
            </div>

            <div className="status-display">
              <div className="status-label">Estado:</div>
              <div className="status-message">{status}</div>
            </div>
          </div>
        </div>

        <div className="selection-panel">
          <div className="gesture-reference-section">
            <h3>Referencia del Gesto</h3>
            <GestureReference label={selectedLabel} />
          </div>

          <div className="selection-group">
            <h3>Vocales</h3>
            <div className="button-grid vowels-grid">
              {vowels.map((vowel) => (
                <button key={vowel} onClick={() => handleLabelSelect(vowel)} disabled={isCapturing} className={`label-btn circle-btn ${selectedLabel === vowel ? 'selected' : ''} ${completedLabels.includes(vowel) ? 'completed' : ''}`}>
                  {vowel}{completedLabels.includes(vowel) && <span className="checkmark">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="selection-group">
            <h3>Números</h3>
            <div className="button-grid numbers-grid">
              {numbers.map((number) => (
                <button key={number} onClick={() => handleLabelSelect(number)} disabled={isCapturing} className={`label-btn circle-btn ${selectedLabel === number ? 'selected' : ''} ${completedLabels.includes(number) ? 'completed' : ''}`}>
                  {number}{completedLabels.includes(number) && <span className="checkmark">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="progress-summary">
            <h4>Progreso de Captura</h4>
            <div className="summary-stats">
              <div className="stat-item">
                <span className="stat-label">Completados:</span>
                <span className="stat-value completed">{completedLabels.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Pendientes:</span>
                <span className="stat-value pending">{(vowels.length + numbers.length) - completedLabels.length}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Total:</span>
                <span className="stat-value total">{vowels.length + numbers.length}</span>
              </div>
            </div>
            <div className="progress-visual">
              <div className="progress-overall" style={{ width: `${(completedLabels.length / (vowels.length + numbers.length)) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {captureHistory.length > 0 && (
        <div className="capture-history">
          <h3>Últimas Capturas</h3>
          <div className="history-grid">
            {captureHistory.map((capture, index) => (
              <div key={index} className="history-item">
                <div className="history-badge completed">{capture.label}</div>
                <div className="history-details">
                  <div className="history-file">{capture.file}</div>
                  <div className="history-time">{capture.timestamp}</div>
                </div>
                <div className="history-frames">{capture.frames} frames</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CaptureForm;



