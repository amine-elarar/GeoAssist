import BrandMark from './BrandMark';
import './AuthLayout.css';

const DEFAULT_FEATURES = [
  'Accès direct Client & Technicien',
  'Session persistante et sécurisée',
  'Gestion rapide des sites géolocalisés',
];

function AuthLayout({
  title,
  subtitle,
  badge = 'Espace sécurisé JWT',
  heroTitle = 'Pilotez vos sites et interventions en temps réel.',
  heroText = 'Connectez-vous pour accéder instantanément à votre interface Client ou Technicien selon votre rôle.',
  features = DEFAULT_FEATURES,
  children,
}) {
  return (
    <div className="auth-page">
      <div className="auth-shell">
        <aside className="auth-hero">
          <div className="auth-hero-top">
            <BrandMark />

            <div className="auth-hero-badge">
              <span className="auth-hero-dot" />
              {badge}
            </div>

            <h2 className="auth-hero-title">{heroTitle}</h2>
            <p className="auth-hero-text">{heroText}</p>
          </div>

          <ul className="auth-hero-features">
            {features.map((item, index) => (
              <li key={item}>
                <span className="feature-pill">{index + 1}</span>
                {item}
              </li>
            ))}
          </ul>
        </aside>

        <main className="auth-card">
          <h1 className="auth-title">{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
