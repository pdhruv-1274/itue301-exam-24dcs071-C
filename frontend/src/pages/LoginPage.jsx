import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim() || !password.trim() || (isRegister && !name.trim())) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      if (isRegister) {
        await apiRequest("/auth/register", {
          method: "POST",
          body: { name: name.trim(), email: email.trim(), phone: phone.trim(), password },
        });
        setSuccess("Account created successfully. Please sign in.");
        setIsRegister(false);
        setPassword("");
      } else {
        const data = await apiRequest("/auth/login", {
          method: "POST",
          body: { email: email.trim(), password },
        });
        login(data.customer, data.token);
        navigate(data.customer?.role === "agent" ? "/agent" : "/my-parcels", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <section className="auth-brand-panel">
        <div className="auth-logo">
          <Package size={28} color="#EA580C" />
          <span>SwiftParcel</span>
        </div>

        <div>
          <h1 className="auth-tagline">Delivering trust, every mile.</h1>
          <p className="auth-desc">
            Book regional shipments, calculate instant rates, and track every parcel from hub to doorstep.
          </p>
        </div>

        <div style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.65)" }}>
          Regional Courier &amp; Logistics Platform
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="card auth-card">
          <h2 style={{ fontSize: "1.375rem", fontWeight: 700, color: "var(--primary)", marginBottom: "6px" }}>
            {isRegister ? "Create an account" : "Welcome back"}
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem", marginBottom: "20px" }}>
            {isRegister
              ? "Register as a customer to book and track parcels."
              : "Sign in to manage your parcels and bookings."}
          </p>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <>
                <div className="form-group">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Patel"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone" className="form-label">Phone Number</label>
                  <input
                    id="phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">Password</label>
              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="form-input"
                  style={{ paddingRight: "40px" }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-accent"
              style={{ width: "100%", marginTop: "8px" }}
              disabled={loading}
            >
              <span>{loading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}</span>
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div style={{ marginTop: "20px", textAlign: "center", fontSize: "0.875rem", color: "var(--text-secondary)" }}>
            {isRegister ? "Already have an account?" : "New to SwiftParcel?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegister((prev) => !prev);
                setError("");
                setSuccess("");
              }}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {isRegister ? "Sign in" : "Register now"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
