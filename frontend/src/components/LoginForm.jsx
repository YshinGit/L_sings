// src/components/LoginForm.jsx
import { useState } from 'react';
import { loginUser, registerUser } from '../api/backend';

const LoginForm = ({ setUser }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = isLogin
        ? await loginUser(formData.username, formData.password)
        : await registerUser(formData.username, formData.password);

      setUser({
        username: formData.username,
        role: response.data.role
      });
    } catch (err) {
      setError(err.response?.data?.detail || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>{isLogin ? 'Iniciar Sesión' : 'Registrarse'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Usuario:</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>Contraseña:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading ? 'Cargando...' : (isLogin ? 'Entrar' : 'Registrarse')}
          </button>
        </form>

        <p>
          {isLogin ? '¿No tienes cuenta?' : '¿Ya tienes cuenta?'}
          <button
            type="button"
            className="switch-mode"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? 'Regístrate aquí' : 'Inicia sesión aquí'}
          </button>
        </p>
      </div>

      <style jsx>{`
        .login-container {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          background: linear-gradient(135deg, #0f0f0f, #1a1a1a);
          padding: 2rem;
        }

        .login-form {
          background: rgba(20, 20, 20, 0.95);
          backdrop-filter: blur(12px);
          padding: 2.5rem;
          border-radius: 16px;
          border: 1px solid #00ffcc;
          box-shadow: 0 0 25px rgba(0, 255, 204, 0.2);
          width: 100%;
          max-width: 400px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .login-form:hover {
          transform: translateY(-4px);
          box-shadow: 0 0 35px rgba(0, 255, 204, 0.35);
        }

        .login-form h2 {
          text-align: center;
          color: #00ffcc;
          margin-bottom: 2rem;
          font-size: 1.8rem;
        }

        .input-group {
          margin-bottom: 1.2rem;
        }

        .input-group label {
          display: block;
          margin-bottom: 0.4rem;
          color: #ddd;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .input-group input {
          width: 100%;
          padding: 0.8rem;
          border: 1px solid #333;
          border-radius: 8px;
          background: #111;
          color: #f5f5f5;
          box-sizing: border-box;
          transition: border 0.3s, box-shadow 0.3s;
        }

        .input-group input:focus {
          border: 1px solid #00ffcc;
          box-shadow: 0 0 8px rgba(0, 255, 204, 0.5);
          outline: none;
        }

        button[type="submit"] {
          width: 100%;
          padding: 0.9rem;
          background: #00ffcc;
          color: #0f0f0f;
          border: none;
          border-radius: 8px;
          font-weight: bold;
          font-size: 1rem;
          cursor: pointer;
          margin-top: 1rem;
          transition: background 0.3s, transform 0.2s;
        }

        button[type="submit"]:hover:not(:disabled) {
          background: #00e6b8;
          transform: translateY(-2px);
        }

        button[type="submit"]:disabled {
          background: #444;
          cursor: not-allowed;
        }

        .error-message {
          color: #ff6b6b;
          background: rgba(255, 107, 107, 0.1);
          padding: 0.6rem;
          border-radius: 6px;
          margin: 1rem 0;
          text-align: center;
          font-size: 0.9rem;
        }

        p {
          text-align: center;
          margin-top: 1.5rem;
          color: #aaa;
        }

        .switch-mode {
          background: none;
          border: none;
          color: #00ccff;
          font-weight: bold;
          cursor: pointer;
          margin-left: 0.5rem;
          transition: color 0.3s;
        }

        .switch-mode:hover {
          color: #00ffcc;
        }
      `}</style>
    </div>
  );
};

export default LoginForm;