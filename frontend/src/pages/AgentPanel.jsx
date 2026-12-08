import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcelIdOrTracking, setParcelIdOrTracking] = useState("");
  const [status, setStatus] = useState("in-transit");
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadHubs = async () => {
    try {
      const data = await apiRequest("/hubs");
      setHubs(data.hubs || []);
    } catch {
      setError("Failed to load hubs.");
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
    try {
      const data = await apiRequest(`/hubs/${hubId}`, {
        method: "PATCH",
        token,
      });
      setHubs((prev) => prev.map((h) => (h._id === hubId ? data.hub : h)));
      setMessage(`Hub ${data.hub.name} is now ${data.hub.isOperational ? "Operational" : "Unavailable"}.`);
    } catch (err) {
      setError(err.message || "Failed to toggle hub status.");
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Panel</h1>
          <p className="page-subtitle">Update parcel delivery status and manage hub operations.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="two-col-grid">
        <section className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "16px" }}>
            Update Parcel Status
          </h2>
          <form onSubmit={handleStatusUpdate}>
            <div className="form-group">
              <label htmlFor="parcelId" className="form-label">Parcel Tracking ID or ObjectId</label>
              <input
                id="parcelId"
                type="text"
                className="form-input"
                value={parcelIdOrTracking}
                onChange={(e) => setParcelIdOrTracking(e.target.value)}
                placeholder="e.g. SP1001"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus" className="form-label">Next Status</label>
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
              {updating ? "Updating..." : "Update Status"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "16px" }}>
            Hub Management
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {hubs.map((hub) => (
              <div
                key={hub._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{hub.name}</div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
                    {hub.city} — {hub.pincode}
                  </div>
                </div>
                <button
                  type="button"
                  className={`btn ${hub.isOperational ? "btn-primary" : "btn-accent"}`}
                  style={{ padding: "6px 12px", fontSize: "0.8125rem" }}
                  onClick={() => handleToggleHub(hub._id)}
                >
                  {hub.isOperational ? "Operational" : "Unavailable"}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
