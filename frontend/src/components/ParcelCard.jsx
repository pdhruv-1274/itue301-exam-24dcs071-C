import { useState } from "react";
import {
  Package,
  Truck,
  MapPin,
  CheckCircle,
  XCircle,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const STATUS_COLORS = {
  booked: { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
  "in-transit": { backgroundColor: "#FFEDD5", color: "#C2410C" },
  "out-for-delivery": { backgroundColor: "#F3E8FF", color: "#7E22CE" },
  delivered: { backgroundColor: "#DCFCE7", color: "#15803D" },
  cancelled: { backgroundColor: "#F1F5F9", color: "#475569" },
};

const STAGES = [
  { key: "booked", label: "Booked", icon: Package },
  { key: "in-transit", label: "In Transit", icon: Truck },
  { key: "out-for-delivery", label: "Out for Delivery", icon: Truck },
  { key: "delivered", label: "Delivered", icon: MapPin },
];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
}) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;
  const activeIndex = STAGES.findIndex((s) => s.key === status);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <article className="card parcel-card">
      <div className="parcel-card-header">
        <div className="tracking-group">
          <Package size={18} color="var(--primary)" />
          <span className="tracking-id">{trackingId}</span>
          <button
            type="button"
            className="copy-btn"
            onClick={handleCopy}
            aria-label={`Copy tracking ID ${trackingId}`}
          >
            {copied ? <Check size={12} color="var(--success)" /> : <Copy size={12} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
          {serviceType === "express" && <span className="express-tag">EXPRESS</span>}
        </div>

        <span className="badge" style={badgeStyle}>
          {status}
        </span>
      </div>

      <div className="parcel-details-grid">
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

      {status === "cancelled" ? (
        <div className="cancelled-banner">
          <XCircle size={16} />
          <span>Shipment Cancelled</span>
        </div>
      ) : (
        <div className="stepper" aria-label="Shipment progress">
          {STAGES.map((stage, idx) => {
            const isCompleted = status === "delivered" ? idx <= activeIndex : idx < activeIndex;
            const isActive = status !== "delivered" && idx === activeIndex;
            const StageIcon = isCompleted ? CheckCircle : stage.icon;

            return (
              <div
                key={stage.key}
                className={`step-item ${isCompleted ? "completed" : ""} ${isActive ? "active" : ""}`}
              >
                <div className="step-dot">
                  <StageIcon size={14} />
                </div>
                <span className="step-label">{stage.label}</span>
              </div>
            );
          })}
        </div>
      )}

      {expanded && (
        <div className="route-box">
          <div>
            <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>
              Origin Hub
            </div>
            <strong>
              {originHub?.name ? `${originHub.name} (${originHub.city})` : "Origin Hub"}
            </strong>
          </div>
          <div className="route-line" aria-hidden="true" />
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", textTransform: "uppercase" }}>
              Destination
            </div>
            <strong>{destinationCity}</strong>
          </div>
        </div>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          <span>{expanded ? "Hide Details" : "View Details"}</span>
        </button>

        {status === "booked" && onCancel && (
          <button
            type="button"
            className="btn btn-outline-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
