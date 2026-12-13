import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import AuthAlert from '../components/AuthAlert';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { loginApi } from '../services/api';
import { getDashboardPathByRole } from '../routes/roleRedirect';
import './Login.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading, user, login } = useAuth();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: loginApi,
    onSuccess: ({ token, user: loggedUser }) => login(token, loggedUser),
  });

  const successMessage = location.state?.message || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [serverError, setServerError] = useState('');
  const [serverDetails, setServerDetails] = useState([]);

  if (isLoading) {
    return <div className="session-loader">Vérification de la session...</div>;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  const validateForm = () => {
    let isValid = true;
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setEmailError("L'adresse email est obligatoire.");
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError('Veuillez saisir une adresse email valide.');
      isValid = false;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError('Le mot de passe est obligatoire.');
      isValid = false;
    } else {
      setPasswordError('');
    }

    return isValid;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setServerDetails([]);

    if (!validateForm()) {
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
      const responseData = error.response?.data;

      if (responseData) {
        setServerError(responseData.message || 'Échec de la connexion.');
        setServerDetails(Array.isArray(responseData.errors) ? responseData.errors : []);
      } else {
        setServerError('Impossible de contacter le serveur Backend.');
      }
    }
  };

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Entrez vos identifiants pour continuer sur GeoAssist"
    >
      {successMessage && (
        <div className="auth-success" role="status">
          {successMessage}
        </div>
      )}

      <AuthAlert message={serverError} details={serverDetails} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="email">
            Adresse email
          </label>
          <input
            id="email"
            type="email"
            className={`form-input ${emailError ? 'has-error' : ''}`}
            placeholder="exemple@geoassist.ma"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError) setEmailError('');
            }}
            autoComplete="email"
          />
          {emailError && <p className="field-error">{emailError}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">
            Mot de passe
          </label>
          <div className="input-wrapper">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input with-toggle ${passwordError ? 'has-error' : ''}`}
              placeholder="Votre mot de passe"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (passwordError) setPasswordError('');
              }}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Masquer' : 'Afficher'}
            </button>
          </div>
          {passwordError && <p className="field-error">{passwordError}</p>}
        </div>

        <button type="submit" className="btn-primary" disabled={isPending}>
          {isPending ? 'Connexion en cours...' : 'Se connecter'}
        </button>
      </form>

      <p className="auth-switch">
        Pas encore de compte ? <Link to="/register">Créer un compte</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
