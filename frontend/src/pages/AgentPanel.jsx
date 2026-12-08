import { useEffect, useState } from "react";
import {
  Truck,
  Warehouse,
  CheckCircle,
  AlertCircle,
  Search,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

const STATUS_SEQUENCE = ["Booked", "In Transit", "Out for Delivery", "Delivered"];
const RECENT_UPDATES_KEY = "swiftparcel_agent_recent_updates";

const STATUS_BADGE_STYLES = {
  booked: { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
  "in-transit": { backgroundColor: "#FFEDD5", color: "#C2410C" },
  "out-for-delivery": { backgroundColor: "#F3E8FF", color: "#7E22CE" },
  delivered: { backgroundColor: "#DCFCE7", color: "#15803D" },
  cancelled: { backgroundColor: "#F1F5F9", color: "#475569" },
};

export default function AgentPanel() {
  const { customer, token } = useAuth();
  const [parcelIdOrTracking, setParcelIdOrTracking] = useState("");
  const [status, setStatus] = useState("in-transit");
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubSearch, setHubSearch] = useState("");
  const [hubFilter, setHubFilter] = useState("All");
  const [togglingHubId, setTogglingHubId] = useState(null);
  const [recentUpdates, setRecentUpdates] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_UPDATES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadHubs = async () => {
    setHubsLoading(true);
    try {
      const data = await apiRequest("/hubs");
      setHubs(data.hubs || []);
    } catch {
      setError("Failed to load hubs.");
    } finally {
      setHubsLoading(false);
    }
  };

  useEffect(() => {
    loadHubs();
  }, []);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    if (!parcelIdOrTracking.trim()) {
      setError("Enter a Parcel ID or Tracking ID.");
      return;
    }

    setUpdating(true);
    try {
      const data = await apiRequest(`/parcels/${parcelIdOrTracking.trim()}/status`, {
        method: "PATCH",
        token,
        body: { status },
      });
      setMessage(`Updated ${data.parcel.trackingId} to ${data.parcel.status}.`);
      setRecentUpdates((prev) => {
        const entry = {
          trackingId: data.parcel.trackingId,
          status: data.parcel.status,
          destinationCity: data.parcel.destinationCity,
          updatedAt: data.parcel.updatedAt || new Date().toISOString(),
        };
        const next = [entry, ...prev.filter((item) => item.trackingId !== entry.trackingId)].slice(0, 10);
        localStorage.setItem(RECENT_UPDATES_KEY, JSON.stringify(next));
        return next;
      });
      setParcelIdOrTracking("");
    } catch (err) {
      setError(err.message || "Failed to update parcel status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleHub = async (hubId) => {
    setMessage("");
    setError("");
    setTogglingHubId(hubId);
    try {
      const data = await apiRequest(`/hubs/${hubId}`, {
        method: "PATCH",
        token,
      });
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setMessage(
        `Hub ${data.hub.name} is now ${data.hub.isOperational ? "Operational" : "Unavailable"}.`
      );
    } catch (err) {
      setError(err.message || "Failed to toggle hub status.");
    } finally {
      setTogglingHubId(null);
    }
  };

  const totalHubs = hubs.length;
  const operationalHubs = hubs.filter((h) => h.isOperational).length;
  const unavailableHubs = hubs.filter((h) => !h.isOperational).length;

  const filteredHubs = hubs.filter((hub) => {
    const matchesFilter =
      hubFilter === "All" ||
      (hubFilter === "Operational" && hub.isOperational) ||
      (hubFilter === "Unavailable" && !hub.isOperational);
    const q = hubSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      hub.name.toLowerCase().includes(q) ||
      hub.city.toLowerCase().includes(q) ||
      hub.pincode.includes(q);
    return matchesFilter && matchesSearch;
  });

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <h1 className="page-title">Agent Operations</h1>
            <span className="role-pill" style={{ backgroundColor: "#14283F", color: "#FDBA74" }}>
              agent
            </span>
          </div>
          <p className="page-subtitle">
            Logged in as <strong>{customer?.name || "Delivery Agent"}</strong> — Advance shipment statuses and manage hub availability.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.875rem",
            color: "var(--text-secondary)",
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border)",
            padding: "8px 14px",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <ShieldCheck size={16} color="var(--accent)" />
          <span>{todayLabel}</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <section className="stats-grid-3" aria-label="Hub overview">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Hubs</div>
            <div className="stat-value">{totalHubs}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#EFF6FF", color: "#1D4ED8" }}>
            <Warehouse size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Operational Hubs</div>
            <div className="stat-value">{operationalHubs}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>
            <CheckCircle size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Unavailable Hubs</div>
            <div className="stat-value">{unavailableHubs}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#FEE2E2", color: "#DC2626" }}>
            <AlertCircle size={20} />
          </div>
        </div>
      </section>

      <div className="two-col-grid" style={{ marginBottom: "24px" }}>
        <section className="card">
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
            <Truck size={20} color="var(--accent)" />
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)" }}>
              Update Parcel Status
            </h2>
          </div>

          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="parcelId" className="form-label">
                Parcel Tracking ID or ObjectId
              </label>
              <input
                id="parcelId"
                type="text"
                className="form-input"
                value={parcelIdOrTracking}
                onChange={(e) => setParcelIdOrTracking(e.target.value)}
                placeholder="e.g. SP421078"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus" className="form-label">
                Next Status
              </label>
              <select
                id="nextStatus"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updating}>
              {updating ? "Updating Status..." : "Update Status"}
            </button>
          </form>
        </section>

        <aside className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "10px" }}>
            Allowed Status Flow
          </h2>
          <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", marginBottom: "16px" }}>
            Parcel statuses advance strictly one step forward at a time. Backward, skipped, or post-delivery/cancelled transitions are rejected.
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
              padding: "14px",
              backgroundColor: "var(--bg)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
            }}
          >
            {STATUS_SEQUENCE.map((step, index) => (
              <div key={step} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    padding: "4px 10px",
                    borderRadius: "999px",
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--primary)",
                  }}
                >
                  {step}
                </span>
                {index < STATUS_SEQUENCE.length - 1 && (
                  <ArrowRight size={14} color="var(--accent)" />
                )}
              </div>
            ))}
          </div>

          <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", marginTop: "14px" }}>
            Toggling a hub&apos;s operational status immediately invalidates the `hubs:all` cache so customers see updated hub availability on the next request.
          </p>
        </aside>
      </div>

      <section className="card" style={{ marginBottom: "24px" }}>
        <div className="toolbar" style={{ marginBottom: "14px" }}>
          <div>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)" }}>
              Recent Parcel Updates
            </h2>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
              History of parcel status transitions updated from this workspace.
            </p>
          </div>
        </div>

        {recentUpdates.length === 0 ? (
          <div className="empty-state" style={{ padding: "24px" }}>
            No parcel status updates recorded yet. Update a parcel above to see it here.
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Destination</th>
                  <th>Latest Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {recentUpdates.map((item) => (
                  <tr key={item.trackingId}>
                    <td style={{ fontFamily: "ui-monospace, monospace", fontWeight: 700, color: "var(--primary)" }}>
                      {item.trackingId}
                    </td>
                    <td>{item.destinationCity || "—"}</td>
                    <td>
                      <span
                        className="badge"
                        style={STATUS_BADGE_STYLES[item.status] || STATUS_BADGE_STYLES.booked}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td style={{ color: "var(--text-secondary)", fontSize: "0.8125rem" }}>
                      {new Date(item.updatedAt).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <div className="toolbar">
          <div>
            <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)" }}>
              Hub Management
            </h2>
            <p style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
              Enable or disable regional dispatch hubs.
            </p>
          </div>

          <div className="toolbar-controls">
            <div className="input-with-icon">
              <span className="input-icon-left">
                <Search size={15} />
              </span>
              <input
                type="text"
                aria-label="Search hubs"
                className="form-input has-left-icon"
                style={{ width: "200px" }}
                placeholder="Search hub or city..."
                value={hubSearch}
                onChange={(e) => setHubSearch(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter hubs by status"
              className="form-select"
              style={{ width: "auto", minWidth: "150px" }}
              value={hubFilter}
              onChange={(e) => setHubFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="Operational">Operational</option>
              <option value="Unavailable">Unavailable</option>
            </select>
          </div>
        </div>

        {hubsLoading ? (
          <div className="empty-state">Loading hubs...</div>
        ) : filteredHubs.length === 0 ? (
          <div className="empty-state">No hubs match your search or filter.</div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hub Name</th>
                  <th>City</th>
                  <th>Pincode</th>
                  <th>Operational Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHubs.map((hub) => (
                  <tr key={hub._id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: 600 }}>
                        <Warehouse size={16} color="var(--primary)" />
                        <span>{hub.name}</span>
                      </div>
                    </td>
                    <td>{hub.city}</td>
                    <td style={{ fontFamily: "ui-monospace, monospace" }}>{hub.pincode}</td>
                    <td>
                      <span
                        className="badge"
                        style={
                          hub.isOperational
                            ? { backgroundColor: "#DCFCE7", color: "#15803D" }
                            : { backgroundColor: "#FEE2E2", color: "#DC2626" }
                        }
                      >
                        {hub.isOperational ? "Operational" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={hub.isOperational}
                        aria-label={`Toggle ${hub.name} operational status`}
                        className={`toggle-switch ${hub.isOperational ? "on" : ""}`}
                        disabled={togglingHubId === hub._id}
                        onClick={() => handleToggleHub(hub._id)}
                      >
                        <span className="toggle-knob" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
