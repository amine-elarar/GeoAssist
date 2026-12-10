import DashboardLayout from '../components/DashboardLayout';

function TechnicienDashboard() {
  return (
    <DashboardLayout
      title="Dashboard Technicien"
      subtitle="Vous êtes connecté en tant que TECHNICIEN. Votre session JWT est active et restaurée automatiquement après actualisation."
    />
  );
}

export default TechnicienDashboard;
