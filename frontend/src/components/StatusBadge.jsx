function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status.toLowerCase()}`}>
      <span className="status-circle"></span>
      {status}
    </span>
  );
}

export default StatusBadge;