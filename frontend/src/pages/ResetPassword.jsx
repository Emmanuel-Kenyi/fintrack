import { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { authApi } from "../api/resources";
import AuthShell from "../components/AuthShell";
import { apiError } from "../utils/formatters";

export default function ResetPassword() {
  const { uid, token } = useParams();
  const [form, setForm] = useState({ new_password: "", password2: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (form.new_password !== form.password2) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authApi.confirmPasswordReset({ uid, token, ...form });
      setComplete(true);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="reset" eyebrow="Account recovery" title="Choose a new password" description="Create a strong password you have not used before.">
      {complete ? (
        <section className="auth-card auth-reset-complete">
          <span className="auth-reset-icon"><LockKeyhole size={24} /></span>
          <h2>Password updated</h2>
          <p>Your password has been reset. You can now sign in to FinTrack.</p>
          <Link className="primary-button auth-submit" to="/login">Continue to sign in <ArrowRight size={18} /></Link>
        </section>
      ) : (
        <form className="auth-card" onSubmit={submit}>
          {error && <div className="error-box auth-error" role="alert">{error}</div>}
          <label className="auth-field"><span>New password</span><div className="auth-input-wrap"><LockKeyhole size={18} /><input className="has-input-action" type={showPassword ? "text" : "password"} required minLength="8" autoComplete="new-password" placeholder="Create a new password" value={form.new_password} onChange={(event) => setForm({ ...form, new_password: event.target.value })} /><button className="auth-input-action" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
          <label className="auth-field"><span>Confirm password</span><div className="auth-input-wrap"><LockKeyhole size={18} /><input type={showPassword ? "text" : "password"} required autoComplete="new-password" placeholder="Repeat your new password" value={form.password2} onChange={(event) => setForm({ ...form, password2: event.target.value })} /></div></label>
          <button className="primary-button auth-submit" disabled={loading}>{loading ? "Updating password..." : <>Reset password <ArrowRight size={18} /></>}</button>
          <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
        </form>
      )}
    </AuthShell>
  );
}
