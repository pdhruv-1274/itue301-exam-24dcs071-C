import { Link, useLocation, useNavigate } from "react-router-dom";
import { Package, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, role, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/my-parcels" className="navbar-brand">
          <Package size={22} className="navbar-brand-icon" />
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links">
          <Link
            to="/book"
            className={`nav-link ${location.pathname === "/book" ? "active" : ""}`}
          >
            Book Parcel
          </Link>
          <Link
            to="/my-parcels"
            className={`nav-link ${location.pathname === "/my-parcels" ? "active" : ""}`}
          >
            My Parcels
          </Link>
          {role === "agent" && (
            <Link
              to="/agent"
              className={`nav-link ${location.pathname === "/agent" ? "active" : ""}`}
            >
              Agent Panel
            </Link>
          )}
        </nav>

        <div className="navbar-user">
          <div className="user-badge">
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
