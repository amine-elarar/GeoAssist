import DashboardLayout from '../components/DashboardLayout';

function ClientDashboard() {
  return (
    <DashboardLayout
      title="Dashboard Client"
      subtitle="Vous êtes connecté en tant que CLIENT. Votre session JWT est active et restaurée automatiquement après actualisation."
    />
  );
}

export default ClientDashboard;
