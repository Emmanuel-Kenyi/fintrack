import { ArrowRight, BarChart3, ShieldCheck, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <main className="landing">
      <nav className="landing-nav">
        <strong>FinTrack</strong>
        <div>
          <Link to="/login">Login</Link>
          <Link className="primary-button" to="/register">Get started</Link>
        </div>
      </nav>
      <section className="hero">
        <div>
          <h1>FinTrack</h1>
          <p>Personal finance clarity for accounts, spending, budgets, savings goals, and everyday money decisions.</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/register">
              Create account <ArrowRight size={18} />
            </Link>
            <Link className="secondary-button" to="/login">Sign in</Link>
          </div>
        </div>
        <div className="hero-preview">
          <div className="preview-card large">
            <span>Current balance</span>
            <strong>UGX 4,850,000</strong>
            <div className="mini-bars"><i /><i /><i /><i /><i /></div>
          </div>
          <div className="preview-grid">
            <span><WalletCards /> 4 accounts</span>
            <span><BarChart3 /> live reports</span>
            <span><ShieldCheck /> private data</span>
          </div>
        </div>
      </section>
    </main>
  );
}
