import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import { useAuth } from '../context/AuthContext';
import ClientDashboard from '../pages/ClientDashboard';
import Login from '../pages/Login';
import Register from '../pages/Register';
import TechnicienDashboard from '../pages/TechnicienDashboard';
import { ROLES, getDashboardPathByRole } from './roleRedirect';

function RootRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return <div className="session-loader">Vérification de la session...</div>;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getDashboardPathByRole(user.role)} replace />;
  }

  return <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute allowedRoles={[ROLES.CLIENT]} />}>
        <Route path="/client/dashboard" element={<ClientDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={[ROLES.TECHNICIEN]} />}>
        <Route path="/technicien/dashboard" element={<TechnicienDashboard />} />
      </Route>

      <Route path="/" element={<RootRedirect />} />
      <Route path="*" element={<RootRedirect />} />
    </Routes>
  );
}

export default AppRoutes;
