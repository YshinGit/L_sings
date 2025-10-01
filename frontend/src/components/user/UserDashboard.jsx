import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ProgressCard from './shared/ProgressCard';  // CAMBIADO
import ExerciseCard from './shared/ExerciseCard';  // CAMBIADO
import { getModelsStatus } from '../../api/backend';
import "./UserDashboard.css";

const UserDashboard = () => {
  const navigate = useNavigate();
  const [modelsStatus, setModelsStatus] = useState({ sklearn_available: false, keras_available: false });

  useEffect(() => {
    checkModels();
  }, []);

  const checkModels = async () => {
    try {
      const res = await getModelsStatus();
      setModelsStatus(res.data);
    } catch (error) {
      console.error('Error checking models:', error);
    }
  };

  const exercises = [
    {
      id: 1,
      title: 'Vocales',
      description: 'Practica las señas de A, E, I, O, U',
      icon: '🔤',
      progress: 65,
      route: '/practice/vowels',
      enabled: modelsStatus.sklearn_available || modelsStatus.keras_available
    },
    {
      id: 2,
      title: 'Números',
      description: 'Aprende los números del 0 al 9',
      icon: '🔢',
      progress: 30,
      route: '/practice/numbers',
      enabled: modelsStatus.sklearn_available || modelsStatus.keras_available
    },
    {
      id: 3,
      title: 'Operaciones',
      description: 'Practica operaciones matemáticas',
      icon: '➕',
      progress: 10,
      route: '/practice/operations',
      enabled: modelsStatus.sklearn_available || modelsStatus.keras_available
    }
  ];

  // Progreso del usuario (almacenado en localStorage)
  const userProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
  const masteredVowels = Object.keys(userProgress.vowels || {}).filter(v => userProgress.vowels[v] >= 75).length;
  const masteredNumbers = Object.keys(userProgress.numbers || {}).filter(n => userProgress.numbers[n] >= 75).length;

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <h1>Mi Progreso en LSA</h1>
        <p>Continúa practicando y mejora tus habilidades</p>
      </header>

      <section className="progress-section">
        <h2>Progreso General</h2>
        <div className="progress-cards">
          <ProgressCard title="Vocales Dominadas" value={masteredVowels} total={5} />
          <ProgressCard title="Números Aprendidos" value={masteredNumbers} total={10} />
          <ProgressCard title="Días Consecutivos" value={7} />
        </div>
      </section>

      <section className="practice-section">
        <h2>PRACTICA</h2>
        <div className="exercises-grid">
          {exercises.map(exercise => (
            <ExerciseCard
              key={exercise.id}
              {...exercise}
              onClick={() => {
                if (!exercise.enabled) {
                  alert('Primero necesitas entrenar los modelos en el panel de administración');
                  return;
                }
                navigate(exercise.route);
              }}
            />
          ))}
        </div>
        
        {!(modelsStatus.sklearn_available || modelsStatus.keras_available) && (
          <div className="warning-message">
            ⚠️ Los modelos no están entrenados. Ve al panel de administración para entrenarlos primero.
          </div>
        )}
      </section>
    </div>
  );
};

export default UserDashboard;