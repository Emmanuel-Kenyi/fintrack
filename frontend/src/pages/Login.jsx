import { useState } from "react";
import { Apple, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../utils/formatters";
import AuthShell from "../components/AuthShell";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const googleAuthUrl = import.meta.env.VITE_GOOGLE_AUTH_URL;
  const appleAuthUrl = import.meta.env.VITE_APPLE_AUTH_URL;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }


  function startSocial(provider, url) {
    if (!url) {
      setError(`${provider} sign-in is not configured yet.`);
      return;
    }
    window.location.assign(url);
  }
  return (
    <AuthShell mode="login" eyebrow="Welcome back" title="Sign in to your account" description="Continue to your personal finance dashboard.">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-card-heading"><h2>Account access</h2><p>Use the email and password linked to your account.</p></div>
        {error && <div className="error-box auth-error" role="alert">{error}</div>}

        <label className="auth-field">
          <span>Email address</span>
          <div className="auth-input-wrap">
            <Mail size={18} aria-hidden="true" />
            <input type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </label>

        <label className="auth-field">
          <span>Password</span>
          <div className="auth-input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input className="has-input-action" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <button className="auth-input-action" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
          </div>
        </label>
        <div className="auth-login-options">
          <span />
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <button className="primary-button auth-submit" disabled={loading}>
          {loading ? <><span className="button-spinner" /> Signing in...</> : <>Sign in <ArrowRight size={18} /></>}
        </button>
        <p className="auth-trust"><ShieldCheck size={15} /> Your financial data stays private and secure.</p>
        {(googleAuthUrl || appleAuthUrl) && <><div className="auth-social-divider"><span>or continue with</span></div><div className="auth-social-grid">
          {googleAuthUrl && <button type="button" onClick={() => startSocial("Google", googleAuthUrl)}><span className="google-mark">G</span> Google</button>}
          {appleAuthUrl && <button type="button" onClick={() => startSocial("Apple", appleAuthUrl)}><Apple size={20} /> Apple</button>}
        </div></>}
        <p className="auth-switch">New to FinTrack? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
