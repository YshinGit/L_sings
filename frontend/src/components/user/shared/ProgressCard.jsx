import React from 'react';
import './ProgressCard.css';

const ProgressCard = ({ title, value, total }) => {
  const percentage = total ? Math.round((value / total) * 100) : value;

  return (
    <div className="progress-card">
      <h3>{title}</h3>
      <div className="progress-value">
        {total ? `${value}/${total}` : `${value} días`}
      </div>
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="progress-percentage">{percentage}%</div>
    </div>
  );
};

export default ProgressCard;