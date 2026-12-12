import { STATUS_COLORS } from "../../context/constants";

/** Colour-coded pill for an application status. Colour is the signal;
 *  the label stays readable text (never colour-only). */
const StatusBadge = ({ status }) => {
  const color = STATUS_COLORS[status] || STATUS_COLORS.Withdrawn;
  return (
    <span
      className="status-badge"
      style={{ "--badge": color }}
      title={`Status: ${status}`}
    >
      <span className="status-badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
