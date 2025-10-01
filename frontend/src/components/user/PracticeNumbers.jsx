import React, { useState, useEffect } from 'react';
import PracticeInterface from './shared/PracticeInterface';  // CAMBIADO

const PracticeNumbers = () => {
  const numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const [currentNumber, setCurrentNumber] = useState(0);
  const [progress, setProgress] = useState({});
  const [unlockedNumbers, setUnlockedNumbers] = useState([0]);

  useEffect(() => {
    const savedProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
    setProgress(savedProgress.numbers || {});
    
    const unlocked = numbers.map((_, index) => {
      if (index === 0) return true;
      const prevNumber = numbers[index - 1];
      return savedProgress.numbers?.[prevNumber] >= 75;
    }).map((unlocked, index) => unlocked ? index : -1).filter(i => i !== -1);
    
    setUnlockedNumbers(unlocked.length > 0 ? unlocked : [0]);
  }, []);

  const checkUnlock = (confidence, numberIndex) => {
    if (confidence >= 0.75 && numberIndex < numbers.length - 1) {
      const nextNumber = numberIndex + 1;
      if (!unlockedNumbers.includes(nextNumber)) {
        setUnlockedNumbers(prev => [...prev, nextNumber]);
      }
    }
  };

  const handlePrediction = (prediction, confidence) => {
    const currentNumberChar = numbers[currentNumber];
    const isCorrect = prediction === currentNumberChar;
    
    if (isCorrect) {
      checkUnlock(confidence, currentNumber);
      
      const newProgress = {
        ...progress,
        [currentNumberChar]: Math.max(confidence * 100, progress[currentNumberChar] || 0)
      };
      setProgress(newProgress);
      
      const userProgress = JSON.parse(localStorage.getItem('userProgress') || '{}');
      localStorage.setItem('userProgress', JSON.stringify({
        ...userProgress,
        numbers: newProgress
      }));
    }

    return isCorrect;
  };

  return (
    <PracticeInterface
      title="Práctica de Números"
      currentItem={numbers[currentNumber]}
      items={numbers}
      currentIndex={currentNumber}
      onItemChange={setCurrentNumber}
      unlockedItems={unlockedNumbers}
      onPrediction={handlePrediction}
      instruction={`Muestra el número: ${numbers[currentNumber]}`}
      progressData={progress}
    />
  );
};

export default PracticeNumbers;