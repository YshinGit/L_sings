// src/App.jsx - VERSIÓN CORREGIDA
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import LoginForm from "./components/LoginForm";

// Vistas de usuario - IMPORTACIONES ACTUALIZADAS
import UserDashboard from "./components/user/UserDashboard";
import PracticeVowels from "./components/user/PracticeVowels";
import PracticeNumbers from "./components/user/PracticeNumbers";
import PracticeOperations from "./components/user/PracticeOperations";

// Vistas de admin
import AdminPanel from "./components/admin/AdminPanel";
import StatusPanel from "./components/admin/StatusPanel";
import CaptureForm from "./components/admin/CaptureForm/CaptureForm";
import TrainModel from "./components/admin/TrainModel";
import PredictForm from "./components/admin/PredictForm";
import BackupManager from "./components/admin/BackupManager";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verificar si hay sesión guardada al cargar la aplicación
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Guardar usuario cuando cambie
  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
  }, [user]);

  // Componente para proteger rutas de administrador
  const AdminRoute = ({ children }) => {
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    if (user.role !== 'admin') {
      return <Navigate to="/user" replace />;
    }
    return children;
  };

  // Componente para proteger rutas de usuario normal
  const UserRoute = ({ children }) => {
    return user ? children : <Navigate to="/login" replace />;
  };

  // Componente de carga mientras verifica la autenticación
  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando aplicación...</p>
        <style>{`
          .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100vh;
            background: #1a1a1a;
            color: white;
          }
          .spinner {
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            border-top: 4px solid #00ff88;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin-bottom: 15px;
          }
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <Router>
      {/* Navbar recibe el usuario y la función para actualizarlo */}
      <Navbar user={user} setUser={setUser} />
      
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={
            user ? <Navigate to={user.role === 'admin' ? '/admin' : '/user'} replace /> : <LoginForm setUser={setUser} />
          } 
        />

        {/* Rutas protegidas para usuarios registrados (user y admin) */}
        <Route 
          path="/user" 
          element={
            <UserRoute>
              <UserDashboard />
            </UserRoute>
          } 
        />
        <Route 
          path="/practice/vowels" 
          element={
            <UserRoute>
              <PracticeVowels />
            </UserRoute>
          } 
        />
        <Route 
          path="/practice/numbers" 
          element={
            <UserRoute>
              <PracticeNumbers />
            </UserRoute>
          } 
        />
        <Route 
          path="/practice/operations" 
          element={
            <UserRoute>
              <PracticeOperations />
            </UserRoute>
          } 
        />

        {/* Rutas protegidas SOLO para administradores */}
        <Route 
          path="/admin" 
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/status" 
          element={
            <AdminRoute>
              <StatusPanel />
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/capture" 
          element={
            <AdminRoute>
              <CaptureForm />
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/train" 
          element={
            <AdminRoute>
              <TrainModel />
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/predict" 
          element={
            <AdminRoute>
              <PredictForm />
            </AdminRoute>
          } 
        />
        <Route 
          path="/admin/backup" 
          element={
            <AdminRoute>
              <BackupManager />
            </AdminRoute>
          } 
        />

        {/* Ruta por defecto para páginas no encontradas */}
        <Route path="*" element={<Navigate to={user ? (user.role === 'admin' ? '/admin' : '/user') : '/'} replace />} />
      </Routes>
    </Router>
  );
}

export default App;