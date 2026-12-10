import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { useLoginMutation } from '../services/auth';
import { getDashboardPathByRole } from '../routes/roleRedirect';
import './Login.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const { mutateAsync, isPending } = useLoginMutation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  if (isLoading) {
    return <div className="session-loader">Vérification de la session...</div>;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  const validateFields = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "L'adresse email est obligatoire.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Veuillez saisir une adresse email valide.';
    }

    if (!password) {
      errors.password = 'Le mot de passe est obligatoire.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError(null);

    if (!validateFields()) {
      return;
    }

    try {
      const data = await mutateAsync({
        email: email.trim(),
        password,
      });

      const targetPath = getDashboardPathByRole(data?.user?.role);
      navigate(targetPath, { replace: true });
    } catch (error) {
      const responseData = error?.response?.data;

      if (responseData) {
        setServerError({
          message: responseData.message || 'Échec de la connexion.',
          details: Array.isArray(responseData.errors) ? responseData.errors : [],
        });
      } else {
        setServerError({
          message: 'Impossible de contacter le serveur Backend.',
          details: [],
        });
      }
    }
  };

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Entrez vos identifiants pour continuer sur GeoAssist"
    >
      {serverError && (
        <div className="auth-alert" role="alert">
          <div>{serverError.message}</div>
          {serverError.details.length > 1 && (
            <ul className="auth-alert-list">
              {serverError.details.map((errMsg, index) => (
                <li key={index}>{errMsg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Adresse email
          </label>
          <input
            id="email"
            type="email"
            className={`form-input ${fieldErrors.email ? 'has-error' : ''}`}
            placeholder="exemple@geoassist.ma"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }));
              }
            }}
            autoComplete="email"
          />
          {fieldErrors.email && (
            <p className="field-error">{fieldErrors.email}</p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Mot de passe
          </label>
          <div className="input-wrapper">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input with-toggle ${fieldErrors.password ? 'has-error' : ''}`}
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                }
              }}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="field-error">{fieldErrors.password}</p>
          )}
        </div>

        <button type="submit" className="btn-primary" disabled={isPending}>
          {isPending ? 'Connexion en cours...' : 'Se connecter'}
        </button>
      </form>
    </AuthLayout>
  );
}

export default Login;
