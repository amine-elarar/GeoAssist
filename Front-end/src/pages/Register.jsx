import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import AuthAlert from '../components/AuthAlert';
import AuthLayout from '../components/AuthLayout';
import DashboardIcon from '../components/DashboardIcon';
import { useAuth } from '../context/AuthContext';
import { registerApi } from '../services/api';
import { getDashboardPathByRole } from '../routes/roleRedirect';
import './Login.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLE_OPTIONS = [
  {
    value: 'CLIENT',
    label: 'Client',
    description: 'Gérer mes sites et suivre mes interventions',
    icon: 'building',
  },
  {
    value: 'TECHNICIEN',
    label: 'Technicien',
    description: 'Recevoir et exécuter des missions de terrain',
    icon: 'navigation',
  },
];

function Register() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: registerApi,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CLIENT');
  const [showPassword, setShowPassword] = useState(false);

  const [nameError, setNameError] = useState('');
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
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setNameError('Le nom est obligatoire.');
      isValid = false;
    } else {
      setNameError('');
    }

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
    } else if (password.length < 6) {
      setPasswordError('Le mot de passe doit contenir au moins 6 caractères.');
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
      await mutateAsync({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      navigate('/login', {
        replace: true,
        state: {
          message:
            role === 'TECHNICIEN'
              ? 'Compte technicien créé. Vous pouvez maintenant vous connecter.'
              : 'Compte client créé. Vous pouvez maintenant vous connecter.',
        },
      });
    } catch (error) {
      const responseData = error.response?.data;

      if (responseData) {
        setServerError(responseData.message || "Échec de l'inscription.");
        setServerDetails(
          Array.isArray(responseData.errors) ? responseData.errors : [],
        );
      } else {
        setServerError('Impossible de contacter le serveur Backend.');
      }
    }
  };

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Choisissez votre rôle et rejoignez GeoAssist"
      badge="Inscription Client & Technicien"
      heroTitle="Un seul espace, deux façons d’intervenir."
      heroText="Clients et techniciens créent leur compte depuis le même formulaire, puis accèdent automatiquement à l’interface correspondant à leur rôle."
      features={[
        'Inscription Client ou Technicien',
        'Accès automatique au bon dashboard',
        'Session sécurisée par JWT',
      ]}
    >
      <AuthAlert message={serverError} details={serverDetails} />

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="register-name">
            Nom complet
          </label>
          <input
            id="register-name"
            type="text"
            className={`form-input ${nameError ? 'has-error' : ''}`}
            placeholder="Ahmed Technician"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (nameError) setNameError('');
            }}
            autoComplete="name"
          />
          {nameError && <p className="field-error">{nameError}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-email">
            Adresse email
          </label>
          <input
            id="register-email"
            type="email"
            className={`form-input ${emailError ? 'has-error' : ''}`}
            placeholder="exemple@geoassist.ma"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (emailError) setEmailError('');
            }}
            autoComplete="email"
          />
          {emailError && <p className="field-error">{emailError}</p>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="register-password">
            Mot de passe
          </label>
          <div className="input-wrapper">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              className={`form-input with-toggle ${passwordError ? 'has-error' : ''}`}
              placeholder="6 caractères minimum"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (passwordError) setPasswordError('');
              }}
              autoComplete="new-password"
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

        <fieldset className="role-fieldset">
          <legend className="form-label">Je m’inscris en tant que</legend>
          <div className="role-options">
            {ROLE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`role-option${role === option.value ? ' is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={role === option.value}
                  onChange={(event) => setRole(event.target.value)}
                  className="role-radio"
                />
                <span className="role-option-icon">
                  <DashboardIcon name={option.icon} size={20} />
                </span>
                <span className="role-option-copy">
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" className="btn-primary" disabled={isPending}>
          {isPending ? 'Création du compte...' : 'Créer mon compte'}
        </button>
      </form>

      <p className="auth-switch">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
