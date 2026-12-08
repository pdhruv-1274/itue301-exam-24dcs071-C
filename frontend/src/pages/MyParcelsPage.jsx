import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Package, Truck, CheckCircle, XCircle, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import ParcelCard from "../components/ParcelCard";

export default function MyParcelsPage() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    async function fetchParcels() {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/parcels/my", { token });
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        if (active) {
          setError("Unable to load your parcels. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    if (!window.confirm(`Cancel parcel ${trackingId}?`)) return;

    setFeedback("");
    setError("");
    try {
      const data = await apiRequest(`/parcels/${target._id}/cancel`, {
        method: "PATCH",
        token,
      });
      setParcels((prev) =>
        prev.map((p) => (p._id === target._id ? data.parcel : p))
      );
      setFeedback(`Parcel ${trackingId} cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }
      setError(err.message || "Unable to cancel parcel.");
    }
  };

  const totalCount = parcels.length;
  const inTransitCount = parcels.filter(
    (p) => p.status === "in-transit" || p.status === "out-for-delivery"
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === "delivered").length;
  const cancelledCount = parcels.filter((p) => p.status === "cancelled").length;

  const filteredParcels = parcels.filter((p) => {
    const matchesStatus = statusFilter === "All" || p.status === statusFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      p.trackingId.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <main className="page-container">
      <section className="welcome-banner">
        <div>
          <div className="welcome-eyebrow">
            Welcome back, {customer?.name || "Customer"}
          </div>
          <h1 className="welcome-title">Send, track and manage your parcels.</h1>
          <p className="welcome-desc">
            View real-time shipment statuses, copy tracking IDs, or schedule a new regional dispatch in seconds.
          </p>
          <Link to="/book" className="btn btn-accent">
            <Plus size={16} />
            <span>Book a Parcel</span>
          </Link>
        </div>

        <div className="welcome-illustration" aria-hidden="true">
          <svg width="112" height="78" viewBox="0 0 112 78" fill="none">
            <rect x="6" y="16" width="58" height="40" rx="6" fill="#1E3A56" stroke="#64748B" strokeWidth="1.5" />
            <path d="M64 28H88L102 42V56H64V28Z" fill="#27496D" stroke="#64748B" strokeWidth="1.5" />
            <rect x="72" y="33" width="16" height="10" rx="2" fill="#F97316" fillOpacity="0.85" />
            <circle cx="26" cy="58" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="84" cy="58" r="8" fill="#0F172A" stroke="#94A3B8" strokeWidth="2" />
            <rect x="16" y="25" width="28" height="4" rx="2" fill="#F97316" />
            <rect x="16" y="34" width="20" height="3" rx="1.5" fill="#94A3B8" fillOpacity="0.6" />
          </svg>
        </div>
      </section>

      <section className="stats-grid-4" aria-label="Shipment overview">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Parcels</div>
            <div className="stat-value">{totalCount}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#EFF6FF", color: "#1D4ED8" }}>
            <Package size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">In Transit</div>
            <div className="stat-value">{inTransitCount}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#FFF7ED", color: "#EA580C" }}>
            <Truck size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Delivered</div>
            <div className="stat-value">{deliveredCount}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#DCFCE7", color: "#16A34A" }}>
            <CheckCircle size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Cancelled</div>
            <div className="stat-value">{cancelledCount}</div>
          </div>
          <div className="stat-icon-box" style={{ backgroundColor: "#F1F5F9", color: "#475569" }}>
            <XCircle size={20} />
          </div>
        </div>
      </section>

      <section>
        <div className="toolbar">
          <div>
            <h2 className="page-title" style={{ fontSize: "1.25rem" }}>
              My Shipments
            </h2>
          </div>

          <div className="toolbar-controls">
            <div className="input-with-icon">
              <span className="input-icon-left">
                <Search size={15} />
              </span>
              <input
                type="text"
                aria-label="Search by tracking ID"
                className="form-input has-left-icon"
                style={{ width: "210px" }}
                placeholder="Search tracking ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              aria-label="Filter parcels by status"
              className="form-select"
              style={{ width: "auto", minWidth: "160px" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
              <option value="cancelled">cancelled</option>
            </select>

            <Link to="/book" className="btn btn-primary">
              <Plus size={16} />
              <span>Book New Parcel</span>
            </Link>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        {loading ? (
          <div className="card empty-state">Loading your parcels...</div>
        ) : filteredParcels.length === 0 ? (
          <div className="card empty-state">
            <Package size={36} style={{ marginBottom: "10px", opacity: 0.5 }} />
            <p>No parcels found matching your current filter.</p>
          </div>
        ) : (
          <div className="parcels-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                originHub={parcel.originHubId}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
