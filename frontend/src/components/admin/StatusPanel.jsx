// src/components/admin/StatusPanel.jsx - VERSIÓN PROFESIONAL
import { useState, useEffect } from 'react';
import { getStatus } from '../../api/backend';

const StatusPanel = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStatus = async () => {
    try {
      const response = await getStatus();
      setStatus(response.data);
    } catch (err) {
      setError('Error al cargar el estado del sistema');
      console.error('Error fetching status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 10000); // Actualizar cada 10 segundos
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="panel-loading">
        <div className="loading-spinner"></div>
        <p>Cargando estado del sistema...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel-error">
        <div className="error-icon">⚠️</div>
        <h3>Error del Sistema</h3>
        <p>{error}</p>
        <button onClick={fetchStatus} className="retry-btn">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="status-panel">
      <div className="panel-header">
        <h1>Estado del Sistema</h1>
        <p>Información en tiempo real del funcionamiento del sistema</p>
      </div>
      
      <div className="status-grid">
        <div className="metric-card">
          <div className="metric-header">
            <h3>Capturas Almacenadas</h3>
            <div className="metric-indicator"></div>
          </div>
          <div className="metric-value">{status?.capturas || 0}</div>
          <div className="metric-label">Archivos de gestos capturados</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Modelos Entrenados</h3>
            <div className="metric-indicator"></div>
          </div>
          <div className="metric-value">{status?.modelos || 0}</div>
          <div className="metric-label">Modelos de machine learning</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Ruta de Almacenamiento</h3>
            <div className="metric-indicator"></div>
          </div>
          <div className="metric-path">{status?.storage_path || 'No disponible'}</div>
          <div className="metric-label">Directorio local de datos</div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Última Actualización</h3>
            <div className="metric-indicator online"></div>
          </div>
          <div className="metric-value">{new Date().toLocaleTimeString()}</div>
          <div className="metric-label">Sistema en línea</div>
        </div>
      </div>

      <div className="panel-actions">
        <button onClick={fetchStatus} className="refresh-btn">
          Actualizar Estado
        </button>
        <span className="update-info">
          Actualización automática cada 10 segundos
        </span>
      </div>

      <style jsx>{`
        .status-panel {
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          background: #0f1419;
          min-height: calc(100vh - 60px);
        }
        
        .panel-header {
          margin-bottom: 2.5rem;
          text-align: center;
        }
        
        .panel-header h1 {
          color: #ffffff;
          font-size: 2rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }
        
        .panel-header p {
          color: #a0aec0;
          font-size: 1rem;
        }
        
        .status-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }
        
        .metric-card {
          background: #1a202c;
          border: 1px solid #2d3748;
          border-radius: 8px;
          padding: 1.5rem;
          transition: all 0.3s ease;
        }
        
        .metric-card:hover {
          border-color: #00ff88;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 255, 136, 0.1);
        }
        
        .metric-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }
        
        .metric-header h3 {
          color: #e2e8f0;
          font-size: 0.95rem;
          font-weight: 600;
          margin: 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .metric-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #4a5568;
        }
        
        .metric-indicator.online {
          background: #00ff88;
          box-shadow: 0 0 8px rgba(0, 255, 136, 0.5);
        }
        
        .metric-value {
          font-size: 2.2rem;
          font-weight: 700;
          color: #00ff88;
          margin: 0.5rem 0;
        }
        
        .metric-path {
          font-family: 'Monaco', 'Consolas', monospace;
          font-size: 0.8rem;
          color: #00ff88;
          margin: 0.5rem 0;
          word-break: break-all;
          line-height: 1.3;
        }
        
        .metric-label {
          color: #a0aec0;
          font-size: 0.85rem;
          margin: 0;
        }
        
        .panel-actions {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
          padding-top: 2rem;
          border-top: 1px solid #2d3748;
        }
        
        .refresh-btn {
          background: #2d3748;
          color: #e2e8f0;
          border: 1px solid #4a5568;
          padding: 0.75rem 1.5rem;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
        }
        
        .refresh-btn:hover {
          background: #4a5568;
          color: #ffffff;
        }
        
        .update-info {
          color: #718096;
          font-size: 0.85rem;
        }
        
        .panel-loading, .panel-error {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }
        
        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #2d3748;
          border-top: 3px solid #00ff88;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }
        
        .error-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        
        .panel-error h3 {
          color: #ff6b6b;
          margin-bottom: 0.5rem;
        }
        
        .panel-error p {
          color: #a0aec0;
          margin-bottom: 1.5rem;
        }
        
        .retry-btn {
          background: #ff6b6b;
          color: white;
          border: none;
          padding: 0.5rem 1rem;
          border-radius: 4px;
          cursor: pointer;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @media (max-width: 768px) {
          .status-panel {
            padding: 1rem;
          }
          
          .panel-header h1 {
            font-size: 1.5rem;
          }
          
          .status-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default StatusPanel;