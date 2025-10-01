import React, { useState, useEffect } from 'react';
import PracticeInterface from './shared/PracticeInterface';

const PracticeVowels = () => {
  const vowels = ['A', 'E', 'I', 'O', 'U'];
  const [currentVowel, setCurrentVowel] = useState(0);
  const [progress, setProgress] = useState({});
  const [unlockedVowels, setUnlockedVowels] = useState([0]);

  // Cargar progreso al iniciar
  useEffect(() => {
    const savedProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
    const loadedProgress = savedProgress.vowels || {};
    setProgress(loadedProgress);

    // Determinar vocales desbloqueadas de forma secuencial
    const unlocked = [];
    for (let i = 0; i < vowels.length; i++) {
      if (i === 0 || loadedProgress[vowels[i - 1]] === 100) {
        unlocked.push(i);
      } else {
        break; // se corta la secuencia hasta que la anterior sea 100%
      }
    }
    setUnlockedVowels(unlocked.length > 0 ? unlocked : [0]);
  }, []);

  const handlePrediction = (prediction, confidence) => {
    const currentVowelChar = vowels[currentVowel];
    const isCorrect = prediction === currentVowelChar;

    if (isCorrect) {
      // Convertir confianza a porcentaje entero
      const newScore = Math.round(confidence * 100);

      // Guardar el valor más alto alcanzado
      const updatedScore = Math.max(newScore, progress[currentVowelChar] || 0);

      const newProgress = {
        ...progress,
        [currentVowelChar]: updatedScore,
      };
      setProgress(newProgress);

      // Guardar en localStorage
      const userProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
      localStorage.setItem(
        'userProgress',
        JSON.stringify({
          ...userProgress,
          vowels: newProgress,
        })
      );

      // Si llega al 100%, desbloquear la siguiente vocal
      if (updatedScore === 100 && currentVowel < vowels.length - 1) {
        setUnlockedVowels(prev => {
          if (!prev.includes(currentVowel + 1)) {
            return [...prev, currentVowel + 1];
          }
          return prev;
        });
      }
    }

    return isCorrect;
  };

  return (
    <PracticeInterface
      title="Práctica de Vocales"
      currentItem={vowels[currentVowel]}
      items={vowels}
      currentIndex={currentVowel}
      onItemChange={setCurrentVowel}
      unlockedItems={unlockedVowels}
      onPrediction={handlePrediction}
      instruction={`Realiza la seña para la vocal: ${vowels[currentVowel]}`}
      progressData={progress}
    />
  );
};

export default PracticeVowels;
