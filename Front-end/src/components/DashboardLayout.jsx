import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandMark from './BrandMark';
import DashboardIcon from './DashboardIcon';
import './DashboardLayout.css';

const get_initials = (name) => {
  if (!name) {
    return 'GA';
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
};

function DashboardLayout({
  title,
  subtitle,
  navItems = [],
  activeNav,
  onNavChange,
  children,
}) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const portalLabel =
    user?.role === 'TECHNICIEN' ? 'Espace technicien' : 'Espace client';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleNavClick = (id) => {
    onNavChange?.(id);
    setMenuOpen(false);
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        {menuOpen && (
          <button
            type="button"
            className="sidebar-overlay"
            aria-label="Fermer le menu"
            onClick={() => setMenuOpen(false)}
          />
        )}

        <aside
          className={`dashboard-sidebar${menuOpen ? ' is-open' : ''}`}
          aria-label="Navigation principale"
        >
          <div className="sidebar-brand-row">
            <BrandMark subtitle={portalLabel} size="sm" />
            <button
              type="button"
              className="sidebar-close"
              aria-label="Fermer le menu"
              onClick={() => setMenuOpen(false)}
            >
              <DashboardIcon name="close" size={20} />
            </button>
          </div>

          {navItems.length > 0 && (
            <nav className="sidebar-nav" aria-label="Sections du dashboard">
              <span className="sidebar-section-label">Navigation</span>
              {navItems.map((item) => {
                const isActive = item.id === activeNav;

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sidebar-nav-item${isActive ? ' active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavClick(item.id)}
                  >
                    <DashboardIcon name={item.icon} size={19} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          <div className="sidebar-footer">
            <div className="sidebar-user-card">
              <div className="sidebar-user-top">
                <span className="sidebar-avatar">{get_initials(user?.name)}</span>
                <div className="sidebar-user-copy">
                  <strong>{user?.name || 'Utilisateur'}</strong>
                  <span>{user?.email}</span>
                </div>
              </div>

              <button
                type="button"
                className="sidebar-logout"
                onClick={handleLogout}
              >
                <DashboardIcon name="logout" size={17} />
                Déconnexion
              </button>
            </div>
          </div>
        </aside>

        <div className="dashboard-main">
          <header className="dashboard-topbar">
            <button
              type="button"
              className="topbar-menu"
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <DashboardIcon name="menu" size={21} />
            </button>

            <div className="topbar-heading">
              <span className="topbar-eyebrow">{portalLabel}</span>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>

            <div className="topbar-actions">
              <span className="topbar-session">
                <span className="topbar-session-dot" />
                Session active
              </span>
              <span className="role-badge">{user?.role}</span>
              <span className="topbar-avatar" aria-hidden="true">
                {get_initials(user?.name)}
              </span>
            </div>
          </header>

          <main className="dashboard-content">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
