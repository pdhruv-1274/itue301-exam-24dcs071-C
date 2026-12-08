const STATUS_COLORS = {
  booked: { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
  "in-transit": { backgroundColor: "#FFEDD5", color: "#C2410C" },
  "out-for-delivery": { backgroundColor: "#F3E8FF", color: "#7E22CE" },
  delivered: { backgroundColor: "#DCFCE7", color: "#15803D" },
  cancelled: { backgroundColor: "#F1F5F9", color: "#475569" },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <article className="card parcel-card">
      <div className="parcel-card-header">
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span className="tracking-id">{trackingId}</span>
          {serviceType === "express" && (
            <span className="express-tag">EXPRESS</span>
          )}
        </div>
        <span className="badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-details">
        <div>
          <span>Destination: </span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span>Weight: </span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span>Service: </span>
          <strong style={{ textTransform: "capitalize" }}>{serviceType}</strong>
        </div>
        <div>
          <span>Charge: </span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === "booked" && onCancel && (
        <div style={{ marginTop: "4px", display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
