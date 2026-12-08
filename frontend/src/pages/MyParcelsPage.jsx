import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Package } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import ParcelCard from "../components/ParcelCard";

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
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

  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  return (
    <main className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">Track and manage your shipments ({parcels.length} total).</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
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

          <Link to="/book" className="btn btn-accent">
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
          <p>No parcels found for the selected filter.</p>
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
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </main>
  );
}
