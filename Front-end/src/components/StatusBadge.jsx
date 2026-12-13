import { get_status_class, get_status_label } from '../constants/interventions';

function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${get_status_class(status)}`}>
      {get_status_label(status)}
    </span>
  );
}

export default StatusBadge;
