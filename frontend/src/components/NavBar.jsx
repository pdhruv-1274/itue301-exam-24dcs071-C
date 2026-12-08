import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Package, LogOut, PlusCircle, ClipboardList, ShieldCheck, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate("/", { replace: true });
  };

  const isAgent = role === "agent";
  const homePath = isAgent ? "/agent" : "/my-parcels";

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={homePath} className="navbar-brand" onClick={() => setMobileOpen(false)}>
          <span className="navbar-brand-badge">
            <Package size={20} />
          </span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          {!isAgent && (
            <>
              <Link
                to="/book"
                className={`nav-link ${location.pathname === "/book" ? "active" : ""}`}
              >
                <PlusCircle size={16} />
                <span>Book Parcel</span>
              </Link>
              <Link
                to="/my-parcels"
                className={`nav-link ${location.pathname === "/my-parcels" ? "active" : ""}`}
              >
                <ClipboardList size={16} />
                <span>My Parcels</span>
              </Link>
            </>
          )}

          {isAgent && (
            <Link
              to="/agent"
              className={`nav-link ${location.pathname === "/agent" ? "active" : ""}`}
            >
              <ShieldCheck size={16} />
              <span>Agent Panel</span>
            </Link>
          )}
        </nav>

        <div className="navbar-user">
          <div className="user-profile-chip">
            <span className="user-avatar" aria-hidden="true">
              {getInitials(customer?.name)}
            </span>
            <div className="user-meta">
              <span>{customer?.name || "User"}</span>
              <span className="role-pill">{role || "customer"}</span>
            </div>
          </div>

          <button type="button" className="btn-logout" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? "open" : ""}`}>
        {!isAgent ? (
          <>
            <Link
              to="/book"
              className={`nav-link ${location.pathname === "/book" ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <PlusCircle size={16} />
              <span>Book Parcel</span>
            </Link>
            <Link
              to="/my-parcels"
              className={`nav-link ${location.pathname === "/my-parcels" ? "active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <ClipboardList size={16} />
              <span>My Parcels</span>
            </Link>
          </>
        ) : (
          <Link
            to="/agent"
            className={`nav-link ${location.pathname === "/agent" ? "active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <ShieldCheck size={16} />
            <span>Agent Panel</span>
          </Link>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: "8px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div className="user-meta">
            <span>{customer?.name || "User"}</span>
            <span className="role-pill">{role || "customer"}</span>
          </div>
          <button type="button" className="btn-logout" onClick={handleLogout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
