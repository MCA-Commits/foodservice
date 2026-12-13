import { ShieldAlert } from "lucide-react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./auth.css";

const ROLE_LABELS = {
  customer: "Customer",
  partner: "Restaurant Partner",
  admin: "Administrator",
};

export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="fsow-auth-guard">
        <div className="fsow-guard-card">
          <p>Checking session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles?.length && !allowedRoles.includes(user.role)) {
    const requiredText = allowedRoles.map((r) => ROLE_LABELS[r] || r).join(" or ");
    return (
      <div className="fsow-auth-guard">
        <div className="fsow-guard-card">
          <div className="fsow-guard-icon">
            <ShieldAlert size={28} />
          </div>
          <h2>Access restricted</h2>
          <p>
            You are signed in as <strong>{ROLE_LABELS[user.role] || user.role}</strong>.
            This area requires a <strong>{requiredText}</strong> account.
          </p>
          <div className="fsow-guard-actions">
            <Link to="/" className="fsow-btn-outline">
              Back to Home
            </Link>
            <Link to="/login" className="fsow-btn-primary">
              Switch Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
