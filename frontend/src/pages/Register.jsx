import { useState } from "react";
import { Apple, ArrowLeft, ArrowRight, Coins, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiError } from "../utils/formatters";
import AuthShell from "../components/AuthShell";

export default function Register() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    preferred_currency: "UGX",
    password: "",
    password2: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  const googleAuthUrl = import.meta.env.VITE_GOOGLE_AUTH_URL;
  const appleAuthUrl = import.meta.env.VITE_APPLE_AUTH_URL;

  const passwordScore = [form.password.length >= 8, /[A-Z]/.test(form.password), /[0-9]/.test(form.password)].filter(Boolean).length;

  function continueRegistration() {
    if (!form.full_name.trim() || !form.email.trim()) {
      setError("Enter your full name and email address to continue.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Enter a valid email address to continue.");
      return;
    }
    setError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    if (form.password !== form.password2) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }

  function startSocial(provider, url) {
    if (!url) {
      setError(`${provider} sign-up is not configured yet.`);
      return;
    }
    window.location.assign(url);
  }

  return (
    <AuthShell mode="register" eyebrow="Get started" title="Create your FinTrack account" description="Set up your profile and take control of your money today.">
      <form className="auth-card wide" onSubmit={submit}>
        {error && <div className="error-box auth-error" role="alert">{error}</div>}
        <div className="auth-progress" aria-label={`Registration step ${step} of 2`}>
          <div><span>Step {step} of 2</span><strong>{step * 50}%</strong></div>
          <div className="auth-progress-track"><span style={{ width: `${step * 50}%` }} /></div>
        </div>


        <div className={`auth-step ${step === 1 ? "is-active" : ""}`}>
          <div className="auth-card-heading"><h2>Personal details</h2><p>Tell us the basics about you.</p></div>
          <div className="auth-fields-grid">
          <label className="auth-field">
            <span>Full name</span>
            <div className="auth-input-wrap">
              <UserRound size={18} aria-hidden="true" />
              <input autoComplete="name" placeholder="Your full name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
          </label>
          <label className="auth-field">
            <span>Email address</span>
            <div className="auth-input-wrap">
              <Mail size={18} aria-hidden="true" />
              <input type="email" autoComplete="email" placeholder="you@example.com" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </label>
          <label className="auth-field">
            <span>Phone number <small>Optional</small></span>
            <div className="auth-input-wrap">
              <Phone size={18} aria-hidden="true" />
              <input type="tel" autoComplete="tel" placeholder="e.g. +256 700 000000" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
            </div>
          </label>
          </div>
        </div>
        <div className={`auth-step ${step === 2 ? "is-active" : ""}`}>
          <div className="auth-card-heading"><h2>Secure your account</h2><p>Choose your currency and create a strong password.</p></div><div className="auth-fields-grid">
          <label className="auth-field">
            <span>Preferred currency</span>
            <div className="auth-input-wrap">
              <Coins size={18} aria-hidden="true" />
              <select value={form.preferred_currency} onChange={(e) => setForm({ ...form, preferred_currency: e.target.value })}><option>UGX</option><option>SSP</option><option>USD</option><option>KES</option></select>
            </div>
          </label>
          <label className="auth-field">
            <span>Password</span>
            <div className="auth-input-wrap">
              <LockKeyhole size={18} aria-hidden="true" />
              <input className="has-input-action" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Create a password" required minLength="8" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button className="auth-input-action" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            <div className="password-strength" aria-live="polite">
              <div>{[1, 2, 3].map((level) => <span className={passwordScore >= level ? "is-active" : ""} key={level} />)}</div>
              <small>{!form.password ? "Use 8+ characters, a number and uppercase letter" : ["Weak", "Fair", "Strong"][passwordScore - 1]}</small>
            </div>
          </label>
          <label className="auth-field">
            <span>Confirm password</span>
            <div className="auth-input-wrap">
              <LockKeyhole size={18} aria-hidden="true" />
              <input className="has-input-action" type={showConfirmation ? "text" : "password"} autoComplete="new-password" placeholder="Repeat your password" required value={form.password2} onChange={(e) => setForm({ ...form, password2: e.target.value })} />
              <button className="auth-input-action" type="button" onClick={() => setShowConfirmation((value) => !value)} aria-label={showConfirmation ? "Hide password" : "Show password"}>{showConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
          </label>
        </div></div>

        {step === 1 ? (
          <button className="primary-button auth-submit" type="button" onClick={continueRegistration}>Continue <ArrowRight size={18} /></button>
        ) : (
          <div className="auth-step-actions"><button className="auth-step-back" type="button" onClick={() => { setError(""); setStep(1); }}><ArrowLeft size={17} /> Back</button><button className="primary-button auth-submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Creating account...</> : <>Create account <ArrowRight size={18} /></>}</button></div>
        )}
        <p className="auth-trust"><ShieldCheck size={15} /> Your financial data stays private and secure.</p>
        {(googleAuthUrl || appleAuthUrl) && <><div className="auth-social-divider"><span>or sign up with</span></div><div className="auth-social-grid">
          {googleAuthUrl && <button type="button" onClick={() => startSocial("Google", googleAuthUrl)}><span className="google-mark">G</span> Google</button>}
          {appleAuthUrl && <button type="button" onClick={() => startSocial("Apple", appleAuthUrl)}><Apple size={20} /> Apple</button>}
        </div></>}
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </AuthShell>
  );
}
