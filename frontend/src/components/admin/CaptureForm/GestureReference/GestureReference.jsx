// src/components/admin/CaptureForm/GestureReference/GestureReference.jsx
import React from 'react';
import './GestureReference.css';

const GestureReference = ({ label }) => {
  const gestureInstructions = {
    'A': 'Puño cerrado con el pulgar al lado',
    'E': 'Mano abierta con dedos juntos',
    'I': 'Dedo meñique extendido',
    'O': 'Forma de O con todos los dedos',
    'U': 'Dos dedos extendidos en forma de U',
    '0': 'Puño cerrado',
    '1': 'Dedo índice extendido',
    '2': 'Dos dedos extendidos (índice y medio)',
    '3': 'Tres dedos extendidos',
    '4': 'Cuatro dedos extendidos',
    '5': 'Mano completamente abierta',
    '6': 'Pulgar y meñique extendidos',
    '7': 'Pulgar, índice y medio extendidos',
    '8': 'Pulgar e índice formando L',
    '9': 'Puño con índice doblado'
  };

  if (!label) {
    return (
      <div className="gesture-reference">
        <div className="gesture-placeholder">
          Selecciona una vocal o número
        </div>
        <div className="gesture-label">Referencia del Gesto</div>
        <div className="gesture-instruction">
          Elige una letra o número para ver la referencia visual
        </div>
      </div>
    );
  }

  return (
    <div className="gesture-reference">
      <img 
        src={`/gestures/${label}.png`} 
        alt={`Gesto para ${label}`}
        className="gesture-image"
        onError={(e) => {
          e.target.style.display = 'none';
          // Mostrar placeholder si la imagen falla
          const placeholder = e.target.nextSibling;
          if (placeholder && placeholder.classList.contains('gesture-placeholder')) {
            placeholder.style.display = 'flex';
          }
        }}
      />
      <div 
        className="gesture-placeholder"
        style={{ display: 'none' }}
      >
        Imagen no disponible para {label}
      </div>
      <div className="gesture-label">Gesto: {label}</div>
      <div className="gesture-instruction">
        {gestureInstructions[label] || 'Realiza el gesto correspondiente frente a la cámara'}
      </div>
    </div>
  );
};

export default GestureReference;