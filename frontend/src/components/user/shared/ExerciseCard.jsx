import React from 'react';
import './ExerciseCard.css';

const ExerciseCard = ({ title, description, icon, progress, onClick, enabled = true }) => {
  return (
    <div 
      className={`exercise-card ${enabled ? '' : 'disabled'}`} 
      onClick={enabled ? onClick : undefined}
    >
      <div className="exercise-icon">{icon}</div>
      <div className="exercise-content">
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="exercise-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <span>{progress}%</span>
        </div>
      </div>
      {!enabled && <div className="disabled-overlay">Entrenar modelos primero</div>}
    </div>
  );
};

export default ExerciseCard;