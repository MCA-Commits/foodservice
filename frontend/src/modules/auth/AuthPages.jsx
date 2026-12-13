import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Store,
  User,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./auth.css";

const ROLES = [
  { value: "customer", label: "Customer", icon: User },
  { value: "partner", label: "Restaurant Partner", icon: Store },
  { value: "admin", label: "Administrator", icon: ShieldCheck },
];

function AuthShell({ eyebrow, title, subtitle, sideEyebrow, sideHeading, sideBody, children }) {
  return (
    <main className="fsow-auth-layout">
      <section className="fsow-auth-visual">
        <div className="fsow-auth-visual-top">
          <Link to="/" className="fsow-auth-logo">
            <span aria-hidden="true">🍴</span>
            FSOW<span>.</span>
          </Link>
          <span className="fsow-auth-pill">Crave It. Order It. Track It.</span>
        </div>

        <div className="fsow-auth-visual-body">
          <p className="fsow-auth-eyebrow">{sideEyebrow}</p>
          <h1>{sideHeading}</h1>
          <p>{sideBody}</p>
        </div>

        <div className="fsow-auth-visual-foot">
          <span>FSOW Platform • Role-based Access &amp; Profile Sync</span>
        </div>
      </section>

      <section className="fsow-auth-form-panel">
        <div className="fsow-auth-card">
          <div className="fsow-auth-topbar">
            <Link to="/" className="fsow-auth-mobile-logo">
              🍴 FSOW<span>.</span>
            </Link>
            <Link to="/" className="fsow-auth-back">
              ← Back to Home
            </Link>
          </div>

          <p className="fsow-auth-eyebrow accent">{eyebrow}</p>
          <h2>{title}</h2>
          <p className="fsow-auth-subtext">{subtitle}</p>

          {children}
        </div>
      </section>
    </main>
  );
}

export function LoginPage() {
  const { login, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const signedIn = await login({ email, password });
      const redirectTo =
        location.state?.from ||
        (signedIn.role === "partner" || signedIn.role === "admin"
          ? "/partner"
          : "/profile");
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Sign in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="WELCOME BACK"
      title="Sign in to FSOW"
      subtitle="Access your orders, saved addresses, wishlist, or partner console."
      sideEyebrow="GOOD FOOD. GOOD MOOD."
      sideHeading="Your favourite meals, one sign-in away."
      sideBody="Sign in as a Customer, Restaurant Partner, or Administrator with persistent sessions and role-based dashboards."
    >
      {user && (
        <div className="fsow-session-box">
          <div>
            <strong>Signed in as {user.name}</strong>
            <span>
              {user.email} • {user.role}
            </span>
          </div>
          <div className="fsow-session-actions">
            <Link to="/profile" className="fsow-btn-outline">
              Profile
            </Link>
            <button type="button" className="fsow-btn-ghost" onClick={logout}>
              Sign Out
            </button>
          </div>
        </div>
      )}

      <form className="fsow-auth-form" onSubmit={handleSubmit} noValidate>
        <div className="fsow-field">
          <label htmlFor="react-login-email">Email address</label>
          <div className="fsow-input-icon">
            <Mail size={17} />
            <input
              id="react-login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="fsow-field">
          <div className="fsow-label-row">
            <label htmlFor="react-login-password">Password</label>
            <Link to="/forgot-password" className="fsow-inline-link">
              Forgot password?
            </Link>
          </div>
          <div className="fsow-input-icon">
            <Lock size={17} />
            <input
              id="react-login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="fsow-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && (
          <p className="fsow-alert error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="fsow-btn-primary" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
          <ArrowRight size={17} />
        </button>
      </form>

      <p className="fsow-auth-switch">
        New to FSOW? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("customer");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await register({ name, email, phone, password, role });
      navigate(
        created.role === "partner" || created.role === "admin" ? "/partner" : "/profile",
        { replace: true }
      );
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="JOIN FSOW"
      title="Create your account"
      subtitle="Choose your role and set up your FSOW profile in seconds."
      sideEyebrow="UNIFIED FOOD PLATFORM"
      sideHeading="Discover, order, or manage your kitchen."
      sideBody="Register as a Customer to save addresses and favourites, or join as a Restaurant Partner / Administrator."
    >
      <form className="fsow-auth-form" onSubmit={handleSubmit} noValidate>
        <div className="fsow-field">
          <span className="fsow-field-label">Account role</span>
          <div className="fsow-role-grid">
            {ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  type="button"
                  className={`fsow-role-chip ${role === item.value ? "active" : ""}`}
                  onClick={() => setRole(item.value)}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="react-reg-name">Full name</label>
          <div className="fsow-input-icon">
            <User size={17} />
            <input
              id="react-reg-name"
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              required
            />
          </div>
        </div>

        <div className="fsow-field-grid">
          <div className="fsow-field">
            <label htmlFor="react-reg-email">Email</label>
            <div className="fsow-input-icon">
              <Mail size={17} />
              <input
                id="react-reg-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="fsow-field">
            <label htmlFor="react-reg-phone">Phone</label>
            <div className="fsow-input-icon">
              <Phone size={17} />
              <input
                id="react-reg-phone"
                type="tel"
                maxLength={10}
                inputMode="numeric"
                placeholder="10-digit mobile"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="react-reg-password">Password</label>
          <div className="fsow-input-icon">
            <Lock size={17} />
            <input
              id="react-reg-password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="fsow-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="react-reg-confirm">Confirm password</label>
          <div className="fsow-input-icon">
            <Lock size={17} />
            <input
              id="react-reg-confirm"
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        {error && (
          <p className="fsow-alert error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="fsow-btn-primary" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
          <ArrowRight size={17} />
        </button>
      </form>

      <p className="fsow-auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError("Enter the 10-digit phone number linked to your account.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const msg = await resetPassword({ email, phone, newPassword });
      setSuccess(msg);
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Could not reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="ACCOUNT RECOVERY"
      title="Reset your password"
      subtitle="Verify your email and registered 10-digit phone number to set a new password."
      sideEyebrow="SECURE RECOVERY"
      sideHeading="Back into your account in moments."
      sideBody="Resetting your password restores access to your saved addresses, order history, and favourite restaurants."
    >
      <form className="fsow-auth-form" onSubmit={handleSubmit} noValidate>
        <div className="fsow-field">
          <label htmlFor="reset-email">Registered email</label>
          <div className="fsow-input-icon">
            <Mail size={17} />
            <input
              id="reset-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="reset-phone">Registered phone number</label>
          <div className="fsow-input-icon">
            <Phone size={17} />
            <input
              id="reset-phone"
              type="tel"
              maxLength={10}
              inputMode="numeric"
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="reset-password">New password</label>
          <div className="fsow-input-icon">
            <KeyRound size={17} />
            <input
              id="reset-password"
              type="password"
              placeholder="At least 6 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="fsow-field">
          <label htmlFor="reset-confirm">Confirm new password</label>
          <div className="fsow-input-icon">
            <Lock size={17} />
            <input
              id="reset-confirm"
              type="password"
              placeholder="Re-enter new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && (
          <p className="fsow-alert error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="fsow-alert success" role="status">
            {success}
          </p>
        )}

        <button type="submit" className="fsow-btn-primary" disabled={submitting}>
          {submitting ? "Updating password..." : "Reset password"}
          <ArrowRight size={17} />
        </button>
      </form>

      <p className="fsow-auth-switch">
        Remembered your password? <Link to="/login">Back to Sign in</Link>
      </p>
    </AuthShell>
  );
}
