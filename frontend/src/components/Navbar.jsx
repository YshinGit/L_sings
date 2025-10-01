// src/components/Navbar.jsx - VERSIÓN ACTUALIZADA CON NUEVAS RUTAS
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = ({ user, setUser }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    setUser(null);
    navigate('/');
  };

  const isAdmin = user?.role === 'admin';

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/" className="brand-link">
          <span className="brand-icon">🤟</span>
          <span className="brand-text">Sistema de Reconocimiento de Señas</span>
        </Link>
      </div>
      
      <div className="nav-links">
        {user ? (
          <>
            {/* Enlace diferente según el rol */}
            {isAdmin ? (
              <Link 
                to="/admin" 
                className={`nav-link ${location.pathname.startsWith('/admin') ? 'active' : ''}`}
              >
                Panel de Administración
              </Link>
            ) : (
              // CAMBIO AQUÍ: De "/practice" a "/user"
              <Link 
                to="/user" 
                className={`nav-link ${location.pathname === '/user' ? 'active' : ''}`}
              >
                Mi Dashboard
              </Link>
            )}

            {/* Enlaces solo para admin */}
            {isAdmin && (
              <div className="admin-links">
                <Link 
                  to="/admin/status" 
                  className={`nav-link ${location.pathname === '/admin/status' ? 'active' : ''}`}
                >
                  Estado del Sistema
                </Link>
                <Link 
                  to="/admin/capture" 
                  className={`nav-link ${location.pathname === '/admin/capture' ? 'active' : ''}`}
                >
                  Captura de Gestos
                </Link>
                <Link 
                  to="/admin/train" 
                  className={`nav-link ${location.pathname === '/admin/train' ? 'active' : ''}`}
                >
                  Entrenamiento
                </Link>
                <Link 
                  to="/admin/predict" 
                  className={`nav-link ${location.pathname === '/admin/predict' ? 'active' : ''}`}
                >
                  Pruebas de Predicción
                </Link>
                <Link 
                  to="/admin/backup" 
                  className={`nav-link ${location.pathname === '/admin/backup' ? 'active' : ''}`}
                >
                  Gestión de Backup
                </Link>
              </div>
            )}
            
            <div className="user-section">
              <span className="user-info">
                {user.username} <span className="user-role">({user.role})</span>
              </span>
              <button onClick={handleLogout} className="logout-btn">
                Cerrar Sesión
              </button>
            </div>
          </>
        ) : (
          <Link 
            to="/login" 
            className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
          >
            Iniciar Sesión
          </Link>
        )}
      </div>

      <style jsx>{`
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.8rem 2rem;
          background: #1a1f36;
          border-bottom: 1px solid #2d3748;
          position: sticky;
          top: 0;
          z-index: 1000;
          min-height: 60px;
        }
        
        .brand-link {
          display: flex;
          align-items: center;
          text-decoration: none;
          gap: 0.5rem;
        }
        
        .brand-icon {
          font-size: 1.5rem;
        }
        
        .brand-text {
          font-size: 1.1rem;
          font-weight: 600;
          color: #ffffff;
          letter-spacing: 0.5px;
        }
        
        .nav-links {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }
        
        .admin-links {
          display: flex;
          gap: 1rem;
          border-right: 1px solid #4a5568;
          padding-right: 1.5rem;
          margin-right: 1rem;
        }
        
        .nav-link {
          color: #cbd5e0;
          text-decoration: none;
          padding: 0.5rem 0.8rem;
          border-radius: 4px;
          transition: all 0.2s ease;
          font-size: 0.9rem;
          font-weight: 500;
          white-space: nowrap;
        }
        
        .nav-link:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.05);
        }
        
        .nav-link.active {
          color: #00ff88;
          background: rgba(0, 255, 136, 0.1);
          border: 1px solid rgba(0, 255, 136, 0.3);
        }
        
        .user-section {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .user-info {
          color: #e2e8f0;
          font-size: 0.9rem;
          font-weight: 500;
        }
        
        .user-role {
          color: #00ccff;
          font-size: 0.8rem;
          text-transform: capitalize;
        }
        
        .logout-btn {
          background: #2d3748;
          color: #e2e8f0;
          border: 1px solid #4a5568;
          padding: 0.4rem 1rem;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.85rem;
          font-weight: 500;
        }
        
        .logout-btn:hover {
          background: #4a5568;
          color: #ffffff;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .navbar {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          
          .nav-links {
            flex-wrap: wrap;
            justify-content: center;
          }
          
          .admin-links {
            border-right: none;
            padding-right: 0;
            margin-right: 0;
            border-bottom: 1px solid #4a5568;
            padding-bottom: 1rem;
            margin-bottom: 1rem;
          }
        }
        
        @media (max-width: 768px) {
          .brand-text {
            font-size: 1rem;
          }
          
          .nav-link {
            font-size: 0.85rem;
            padding: 0.4rem 0.6rem;
          }
          
          .user-section {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
