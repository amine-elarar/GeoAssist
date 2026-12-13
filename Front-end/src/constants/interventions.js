export const INTERVENTION_STATUSES = [
  'à prendre en charge',
  'affectée',
  'en_cours',
  'terminee',
];

export const STATUS_LABELS = {
  'à prendre en charge': 'À prendre en charge',
  affectée: 'Affectée',
  en_cours: 'En cours',
  terminee: 'Terminée',
};

export const STATUS_CLASSES = {
  'à prendre en charge': 'status-open',
  affectée: 'status-assigned',
  en_cours: 'status-progress',
  terminee: 'status-done',
};

export const get_status_label = (status) => {
  return STATUS_LABELS[status] || status;
};

export const get_status_class = (status) => {
  return STATUS_CLASSES[status] || 'status-open';
};
