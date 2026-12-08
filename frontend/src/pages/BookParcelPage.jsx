import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackageCheck, MapPin, Scale, Truck, Zap } from "lucide-react";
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
  const basePlusWeight = 50 + 20 * numericWeight;
  const estimate = Math.round(
    basePlusWeight * (serviceType === "express" ? 1.5 : 1)
  );
  const expressSurcharge =
    serviceType === "express" ? estimate - Math.round(basePlusWeight) : 0;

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
          <p className="page-subtitle">
            Choose an operational origin hub and calculate your shipment tariff instantly.
          </p>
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
                  Shipment confirmed! Tracking ID: <strong>{bookedParcel.trackingId}</strong> (₹{bookedParcel.charge})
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
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <MapPin size={16} />
                </span>
                <select
                  id="originHub"
                  className="form-select has-left-icon"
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
            </div>

            <div className="form-group">
              <label htmlFor="destinationCity" className="form-label">Destination City</label>
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <MapPin size={16} />
                </span>
                <input
                  id="destinationCity"
                  type="text"
                  className="form-input has-left-icon"
                  value={destinationCity}
                  onChange={(e) => setDestinationCity(e.target.value)}
                  placeholder="e.g. Surat"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="weightKg" className="form-label">Weight (kg)</label>
              <div className="input-with-icon">
                <span className="input-icon-left">
                  <Scale size={16} />
                </span>
                <input
                  id="weightKg"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  className="form-input has-left-icon"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">Service Type</span>
              <div className="service-cards-grid">
                <button
                  type="button"
                  className={`service-option-card ${serviceType === "standard" ? "selected" : ""}`}
                  onClick={() => setServiceType("standard")}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, color: "var(--primary)", marginBottom: "4px" }}>
                    <Truck size={16} />
                    <span>Standard</span>
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
                    1.0x base tariff • Reliable regional transit
                  </div>
                </button>

                <button
                  type="button"
                  className={`service-option-card ${serviceType === "express" ? "selected" : ""}`}
                  onClick={() => setServiceType("express")}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, color: "var(--accent)", marginBottom: "4px" }}>
                    <Zap size={16} />
                    <span>Express</span>
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "var(--text-secondary)" }}>
                    1.5x tariff • Priority dispatch handling
                  </div>
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-accent" style={{ width: "100%", marginTop: "6px" }} disabled={loading}>
              {loading ? "Booking Parcel..." : "Book Parcel"}
            </button>
          </form>
        </section>

        <aside className="card">
          <h2 style={{ fontSize: "1.125rem", fontWeight: 700, color: "var(--primary)", marginBottom: "14px" }}>
            Booking Summary
          </h2>
          <div className="summary-row">
            <span>Base charge</span>
            <strong>₹50</strong>
          </div>
          <div className="summary-row">
            <span>Weight charge ({numericWeight} kg × ₹20)</span>
            <strong>₹{Math.round(20 * numericWeight)}</strong>
          </div>
          {serviceType === "express" && (
            <div className="summary-row">
              <span>Express surcharge (1.5x)</span>
              <strong style={{ color: "var(--accent)" }}>+₹{expressSurcharge}</strong>
            </div>
          )}
          <div className="summary-row">
            <span>Selected service</span>
            <strong style={{ textTransform: "capitalize" }}>{serviceType}</strong>
          </div>
          <div className="summary-total">
            <span>Estimated charge:</span>
            <span>₹{estimate}</span>
          </div>

          <div
            style={{
              marginTop: "20px",
              padding: "14px",
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--bg)",
              border: "1px solid var(--border)",
              fontSize: "0.8125rem",
              color: "var(--text-secondary)",
            }}
          >
            Final tariff is verified server-side upon booking. Weight limits are 0.1 kg to 30 kg per parcel.
          </div>
        </aside>
      </div>
    </main>
  );
}
