import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandMark from './BrandMark';
import './DashboardLayout.css';

function DashboardLayout({ title, subtitle, children }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <BrandMark subtitle={title} size="sm" />

        <div className="dashboard-user">
          <span className="role-badge">{user?.role}</span>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-card">
          <div className="dashboard-status-pill">
            <span className="dashboard-status-dot" />
            Session active
          </div>
          <h1>{title}</h1>
          <p>{subtitle}</p>

          <div className="session-info">
            <div className="session-item">
              <span className="session-item-label">Nom</span>
              <span className="session-item-value">{user?.name}</span>
            </div>
            <div className="session-item">
              <span className="session-item-label">Email</span>
              <span className="session-item-value">{user?.email}</span>
            </div>
            <div className="session-item">
              <span className="session-item-label">Rôle</span>
              <span className="session-item-value">{user?.role}</span>
            </div>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
