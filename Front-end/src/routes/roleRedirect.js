export const ROLES = {
  CLIENT: 'CLIENT',
  TECHNICIEN: 'TECHNICIEN',
};

export const getDashboardPathByRole = (role) => {
  if (role === ROLES.CLIENT) return '/client/dashboard';
  if (role === ROLES.TECHNICIEN) return '/technicien/dashboard';
  return '/login';
};
