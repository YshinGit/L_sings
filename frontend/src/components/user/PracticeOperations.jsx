import React, { useState, useEffect, useRef } from 'react';
import PracticeInterface from './shared/PracticeInterface';

const PracticeOperations = () => {
  const [currentOperation, setCurrentOperation] = useState(0);
  const [operations, setOperations] = useState([]);
  const [score, setScore] = useState(0);
  const [num1, setNum1] = useState(null);
  const [num2, setNum2] = useState(null);
  const [operator, setOperator] = useState('+');
  const [currentStep, setCurrentStep] = useState('firstNumber');
  const [calculatedResult, setCalculatedResult] = useState(null);
  const [userAnswers, setUserAnswers] = useState({ first: null, second: null });
  const [lastPrediction, setLastPrediction] = useState({ prediction: null, confidence: null });
  const [debugInfo, setDebugInfo] = useState('');
  const [operationCompleted, setOperationCompleted] = useState(false);

  // Usar useRef para valores actuales
  const currentStepRef = useRef(currentStep);
  const num1Ref = useRef(num1);
  const num2Ref = useRef(num2);

  // Actualizar las refs cuando el estado cambie
  useEffect(() => {
    currentStepRef.current = currentStep;
  }, [currentStep]);

  useEffect(() => {
    num1Ref.current = num1;
  }, [num1]);

  useEffect(() => {
    num2Ref.current = num2;
  }, [num2]);

  // Generar operaciones matemáticas simples
  useEffect(() => {
    const generatedOperations = [];
    for (let i = 0; i < 10; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const operation = ['+', '-', '×'][Math.floor(Math.random() * 3)];
      let result;
      
      if (operation === '+') {
        result = num1 + num2;
      } else if (operation === '-') {
        result = Math.max(0, num1 - num2);
      } else {
        result = num1 * num2;
      }
      
      generatedOperations.push({
        problem: `${num1} ${operation} ${num2}`,
        answer: result.toString(),
        userAnswer: null,
        correct: null,
        num1: num1,
        num2: num2,
        operator: operation
      });
    }
    setOperations(generatedOperations);
  }, []);

  // Actualizar números y operador cuando cambia la operación actual
  useEffect(() => {
    if (operations.length > 0 && currentOperation < operations.length) {
      const currentOp = operations[currentOperation];
      setNum1(currentOp.num1);
      setNum2(currentOp.num2);
      setOperator(currentOp.operator);
      setCurrentStep('firstNumber');
      setCalculatedResult(null);
      setUserAnswers({ first: null, second: null });
      setLastPrediction({ prediction: null, confidence: null });
      setOperationCompleted(false);
      setDebugInfo(`Iniciando nueva operación: ${currentOp.problem}`);
    }
  }, [currentOperation, operations]);

  const handlePrediction = (prediction, confidence) => {
    // Si la operación ya está completada, no procesar más predicciones
    if (operationCompleted) {
      console.log('Operación ya completada, ignorando predicción');
      return false;
    }
    
    console.log(`Predicción recibida: "${prediction}", Confianza: ${confidence}`);
    
    // Usar los valores actuales de las refs
    const currentStep = currentStepRef.current;
    const num1 = num1Ref.current;
    const num2 = num2Ref.current;

    // Limpiar y convertir la predicción
    const cleanPrediction = prediction.toString().trim();
    const predictedNum = parseInt(cleanPrediction, 10);
    
    setLastPrediction({ prediction: cleanPrediction, confidence });
    
    const currentOp = operations[currentOperation];
    
    // Calcular resultado esperado
    let expectedResult;
    if (operator === '+') {
      expectedResult = num1 + num2;
    } else if (operator === '-') {
      expectedResult = Math.max(0, num1 - num2);
    } else {
      expectedResult = num1 * num2;
    }

    let isCorrect = false;
    let debugMessage = '';

    console.log(`Paso actual: ${currentStep}, Número esperado: ${currentStep === 'firstNumber' ? num1 : num2}, Número predicho: ${predictedNum}`);

    // Obtener el número esperado para este paso
    const expectedNumber = currentStep === 'firstNumber' ? num1 : num2;
    const stepName = currentStep === 'firstNumber' ? 'primer' : 'segundo';
    
    debugMessage = `Comparando: Predicción "${cleanPrediction}" (convertido a: ${predictedNum}) con ${stepName} número esperado: ${expectedNumber}`;
    
    // Verificar si la predicción es correcta
    if (!isNaN(predictedNum) && predictedNum === expectedNumber && confidence >= 0.5) {
      debugMessage += ` → ✅ CORRECTO!`;
      console.log(debugMessage);
      
      if (currentStep === 'firstNumber') {
        setUserAnswers(prev => ({ ...prev, first: predictedNum }));
        setCurrentStep('secondNumber');
        isCorrect = true;
      } else if (currentStep === 'secondNumber') {
        setUserAnswers(prev => ({ ...prev, second: predictedNum }));
        setCalculatedResult(expectedResult);
        
        // Marcar la operación como completada y correcta
        const updatedOperations = [...operations];
        updatedOperations[currentOperation] = {
          ...currentOp,
          userAnswer: expectedResult.toString(),
          correct: true
        };
        setOperations(updatedOperations);
        
        setScore(prev => prev + 1);
        isCorrect = true;
        setOperationCompleted(true); // Marcar como completada
      }
    } else {
      // Mostrar por qué falló
      if (predictedNum !== expectedNumber) {
        debugMessage += ` → ❌ NÚMEROS NO COINCIDEN`;
      } else if (confidence < 0.5) {
        debugMessage += ` → ❌ CONFIANZA INSUFICIENTE (${confidence})`;
      } else {
        debugMessage += ` → ❌ RAZÓN DESCONOCIDA`;
      }
      console.log(debugMessage);
    }

    setDebugInfo(debugMessage);
    return isCorrect;
  };

  const resetPractice = () => {
    setCurrentOperation(0);
    setScore(0);
    setCurrentStep('firstNumber');
    setCalculatedResult(null);
    setUserAnswers({ first: null, second: null });
    setLastPrediction({ prediction: null, confidence: null });
    setOperationCompleted(false);
    setDebugInfo('Práctica reiniciada');
    
    // Regenerar operaciones
    const generatedOperations = [];
    for (let i = 0; i < 10; i++) {
      const num1 = Math.floor(Math.random() * 10);
      const num2 = Math.floor(Math.random() * 10);
      const operation = ['+', '-', '×'][Math.floor(Math.random() * 3)];
      let result;
      
      if (operation === '+') {
        result = num1 + num2;
      } else if (operation === '-') {
        result = Math.max(0, num1 - num2);
      } else {
        result = num1 * num2;
      }
      
      generatedOperations.push({
        problem: `${num1} ${operation} ${num2}`,
        answer: result.toString(),
        userAnswer: null,
        correct: null,
        num1: num1,
        num2: num2,
        operator: operation
      });
    }
    setOperations(generatedOperations);
  };

  const nextOperation = () => {
    if (currentOperation < operations.length - 1) {
      setCurrentOperation(prev => prev + 1);
    } else {
      // Si es la última operación, mostrar mensaje de finalización
      alert('¡Has completado todas las operaciones!');
    }
  };

  const prevOperation = () => {
    if (currentOperation > 0) {
      setCurrentOperation(prev => prev - 1);
    }
  };

  const getInstruction = () => {
    const currentOp = operations[currentOperation];
    if (!currentOp) return "Cargando...";
    
    if (operationCompleted) {
      return `¡Operación completada! ${num1} ${operator} ${num2} = ${calculatedResult}`;
    }
    
    switch (currentStep) {
      case 'firstNumber':
        return `Muestra el primer número: ${num1}`;
      case 'secondNumber':
        return `Muestra el segundo número: ${num2}`;
      default:
        return `Resuelve: ${currentOp.problem}`;
    }
  };

  const getCustomFeedback = () => {
    // Usar valores actuales para el feedback
    const currentStep = currentStepRef.current;
    const num1 = num1Ref.current;
    const num2 = num2Ref.current;
    
    const expectedNumber = currentStep === 'firstNumber' ? num1 : num2;
    
    if (operationCompleted) {
      return (
        <div className="operation-feedback completed">
          <div className="success-message">
            ¡Operación completada correctamente!
          </div>
          <div className="final-calculation">
            {num1} {operator} {num2} = {calculatedResult}
          </div>
          <div className="navigation-buttons">
            <button onClick={prevOperation} disabled={currentOperation === 0}>
              Anterior
            </button>
            <button onClick={nextOperation}>
              {currentOperation < operations.length - 1 ? 'Siguiente' : 'Finalizar'}
            </button>
          </div>
        </div>
      );
    }
    
    if (lastPrediction.prediction && parseInt(lastPrediction.prediction) === expectedNumber) {
      if (currentStep === 'firstNumber' && userAnswers.first === null) {
        return (
          <div className="operation-feedback correct">
            ✓ Correcto! Primer número: {lastPrediction.prediction}
          </div>
        );
      } else if (currentStep === 'secondNumber' && userAnswers.second === null) {
        return (
          <div className="operation-feedback correct">
            ✓ Correcto! Segundo número: {lastPrediction.prediction}
          </div>
        );
      }
    }
    
    if (currentStep === 'firstNumber' && userAnswers.first !== null) {
      return (
        <div className="operation-feedback correct">
          ✓ Correcto! Primer número: {userAnswers.first}
        </div>
      );
    } else if (currentStep === 'secondNumber') {
      if (userAnswers.first !== null) {
        return (
          <div className="operation-feedback">
            Primer número correcto: {userAnswers.first}. Ahora muestra el segundo número: {num2}
          </div>
        );
      }
    }
    
    // Mostrar feedback de error solo si la predicción no es correcta
    if (lastPrediction.prediction && parseInt(lastPrediction.prediction) !== expectedNumber) {
      return (
        <div className="operation-feedback incorrect">
          ✗ No es correcto. Mostraste: {lastPrediction.prediction}, pero necesitas: {expectedNumber}
        </div>
      );
    }
    
    return null;
  };

  if (operations.length === 0) return <div>Cargando operaciones...</div>;

  const currentOp = operations[currentOperation];

  return (
    <div className="practice-operations">
      <PracticeInterface
        title="Calculadora con Gestos"
        currentItem={currentOp.problem}
        items={operations.map(op => op.problem)}
        currentIndex={currentOperation}
        onItemChange={(index) => {
          setCurrentOperation(index);
          setOperationCompleted(false);
        }}
        unlockedItems={Array.from({length: operations.length}, (_, i) => i)}
        onPrediction={handlePrediction}
        instruction={getInstruction()}
        showAnswer={false}
        customFeedback={getCustomFeedback()}
      />
      
      {/* Información de depuración mejorada */}
      <div className="debug-info" style={{ 
        padding: '15px', 
        margin: '15px 0', 
        backgroundColor: '#f5f5f5', 
        borderRadius: '5px',
        fontSize: '0.9rem',
        border: '1px solid #ddd'
      }}>
        <h4>Información de Depuración:</h4>
        <div><strong>Última predicción:</strong> "{lastPrediction.prediction || 'Ninguna'}"</div>
        <div><strong>Confianza:</strong> {lastPrediction.confidence ? `${(lastPrediction.confidence * 100).toFixed(1)}%` : 'N/A'}</div>
        <div><strong>Paso actual:</strong> {currentStep}</div>
        <div><strong>Número esperado:</strong> {currentStep === 'firstNumber' ? num1 : num2}</div>
        <div><strong>Operación actual:</strong> {currentOp.problem}</div>
        <div><strong>Números capturados:</strong> {userAnswers.first !== null ? userAnswers.first : '?'} y {userAnswers.second !== null ? userAnswers.second : '?'}</div>
        <div><strong>Estado:</strong> {operationCompleted ? 'Completada' : 'En progreso'}</div>
        <div><strong>Debug:</strong> {debugInfo}</div>
      </div>
      
      <div className="operations-progress-indicator">
        <div className={`step ${currentStep === 'firstNumber' ? 'active' : ''}`}>
          Primer Número: {num1}
        </div>
        <div className={`step ${currentStep === 'secondNumber' ? 'active' : ''}`}>
          Segundo Número: {num2}
        </div>
        {calculatedResult && (
          <div className="step result">
            Resultado: {calculatedResult}
          </div>
        )}
      </div>
      
      <div className="current-calculation">
        {userAnswers.first !== null && (
          <div className="calculation-display">
            <span className="number">{userAnswers.first}</span>
            <span className="operator">{operator}</span>
            {userAnswers.second !== null ? (
              <>
                <span className="number">{userAnswers.second}</span>
                <span className="equals">=</span>
                <span className="result">{calculatedResult}</span>
              </>
            ) : (
              <span className="number pending">?</span>
            )}
          </div>
        )}
      </div>
      
      <div className="operations-score">
        <h3>Puntuación: {score}/{operations.length}</h3>
        <button onClick={resetPractice} className="reset-practice-btn">
          Reiniciar Práctica
        </button>
      </div>

      <div className="operations-progress">
        <h4>Progreso:</h4>
        <div className="operations-grid">
          {operations.map((op, index) => (
            <div 
              key={index}
              className={`operation-item ${
                index === currentOperation ? 'current' : 
                op.correct === true ? 'correct' : 
                op.correct === false ? 'incorrect' : 'pending'
              }`}
              onClick={() => {
                setCurrentOperation(index);
                setCurrentStep('firstNumber');
                setUserAnswers({ first: null, second: null });
                setOperationCompleted(false);
              }}
            >
              {index + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PracticeOperations;