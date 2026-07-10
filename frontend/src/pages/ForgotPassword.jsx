import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { authApi } from "../api/resources";
import AuthShell from "../components/AuthShell";
import { apiError } from "../utils/formatters";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await authApi.requestPasswordReset({ email });
      setSent(true);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell mode="forgot" eyebrow="Account recovery" title={sent ? "Check your email" : "Forgot your password?"} description={sent ? "We sent reset instructions if an account exists for that email." : "Enter your account email and we?ll help you regain access."}>
      {sent ? (
        <section className="auth-card auth-recovery-state">
          <span className="auth-recovery-icon"><CheckCircle2 size={27} /></span>
          <h2>Reset link requested</h2>
          <p>Check your inbox and spam folder for a message from FinTrack. The link expires in one hour.</p>
          <button className="secondary-button auth-submit" type="button" onClick={() => setSent(false)}>Try another email</button>
          <Link className="auth-reset-back" to="/login"><ArrowLeft size={16} /> Return to sign in</Link>
        </section>
      ) : (
        <form className="auth-card auth-recovery-form" onSubmit={submit}>
          <span className="auth-recovery-icon"><ShieldCheck size={26} /></span>
          {error && <div className="error-box auth-error" role="alert">{error}</div>}
          <label className="auth-field"><span>Email address</span><div className="auth-input-wrap"><Mail size={18} /><input type="email" required autoFocus autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /></div></label>
          <button className="primary-button auth-submit" disabled={loading}>{loading ? <><span className="button-spinner" /> Sending instructions...</> : <>Send reset instructions <ArrowRight size={18} /></>}</button>
          <p className="auth-recovery-note">For your security, we always show the same confirmation whether or not the email is registered.</p>
          <Link className="auth-reset-back" to="/login"><ArrowLeft size={16} /> Back to sign in</Link>
        </form>
      )}
    </AuthShell>
  );
}
