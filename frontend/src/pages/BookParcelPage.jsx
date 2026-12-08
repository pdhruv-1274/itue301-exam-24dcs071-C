import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackageCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("1");
  const [serviceType, setServiceType] = useState("standard");

  const [loading, setLoading] = useState(false);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookedParcel, setBookedParcel] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const data = await apiRequest("/hubs");
        if (active) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (active) setError("Unable to load origin hubs.");
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const numericWeight = Number(weightKg) || 0;
  const estimate = Math.round(
    (50 + 20 * numericWeight) * (serviceType === "express" ? 1.5 : 1)
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBookedParcel(null);

    if (!originHubId || !destinationCity.trim() || numericWeight < 0.1 || numericWeight > 30) {
      setError("Please select an operational hub, destination city, and weight between 0.1 and 30 kg.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/parcels", {
        method: "POST",
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });
      setBookedParcel(data.parcel);
      setDestinationCity("");
      setWeightKg("1");
      setServiceType("standard");
    } catch (err) {
      setError(err.message || "Failed to book parcel.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">Schedule a pickup from an operational SwiftParcel hub.</p>
        </div>
      </div>

      <div className="two-col-grid">
        <section className="card">
          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <PackageCheck size={18} />
                <span>
                  Booked! Tracking ID: <strong>{bookedParcel.trackingId}</strong> (₹{bookedParcel.charge})
                </span>
              </div>
              <Link to="/my-parcels" style={{ textDecoration: "underline", fontWeight: 600 }}>
                View My Parcels
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="originHub" className="form-label">Origin Hub</label>
              <select
                id="originHub"
                className="form-select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                <option value="">{hubsLoading ? "Loading hubs..." : "Select origin hub"}</option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city}) {!hub.isOperational ? "— Unavailable" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity" className="form-label">Destination City</label>
              <input
                id="destinationCity"
                type="text"
                className="form-input"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Surat"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="weightKg" className="form-label">Weight (kg)</label>
              <input
                id="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                className="form-input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="serviceType" className="form-label">Service Type</label>
              <select
                id="serviceType"
                className="form-select"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (1.0x)</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>

            <button type="submit" className="btn btn-accent" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Booking Parcel..." : "Book Parcel"}
            </button>
          </form>
        </section>

        <aside className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "12px" }}>
            Booking Summary
          </h2>
          <div className="summary-row">
            <span>Base charge</span>
            <span>₹50</span>
          </div>
          <div className="summary-row">
            <span>Weight charge ({numericWeight} kg × ₹20)</span>
            <span>₹{Math.round(20 * numericWeight)}</span>
          </div>
          <div className="summary-row">
            <span>Service</span>
            <span style={{ textTransform: "capitalize" }}>
              {serviceType} {serviceType === "express" ? "(1.5x)" : "(1.0x)"}
            </span>
          </div>
          <div className="summary-total">
            <span>Estimated charge:</span>
            <span>₹{estimate}</span>
          </div>
        </aside>
      </div>
    </main>
  );
}
