import { ArrowLeft, CheckCircle2, Flag, ShieldCheck, TrendingUp, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";

const benefits = [
  [WalletCards, "All your money in one view"],
  [TrendingUp, "Simple insights for better decisions"],
  [ShieldCheck, "Private, secure financial tracking"],
];

export default function AuthShell({ children, eyebrow, title, description, mode = "login" }) {
  return (
    <main className={`auth-page auth-page-${mode}`}>
      <section className="auth-showcase" aria-label="About FinTrack">
        <Link className="auth-brand" to="/" aria-label="FinTrack home">
          <span className="auth-brand-mark"><Flag size={22} /></span>
          <span>FinTrack</span>
        </Link>

        <div className="auth-showcase-copy">
          <span className="auth-kicker"><CheckCircle2 size={15} /> Money clarity starts here</span>
          <h2>Build better money habits, one decision at a time.</h2>
          <p>Track spending, plan budgets, and move confidently toward your financial goals.</p>

          <div className="auth-benefits">
            {benefits.map(([Icon, label]) => (
              <div className="auth-benefit" key={label}>
                <span><Icon size={19} /></span>
                <p>{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="auth-showcase-foot">Your finances. Clearly organized.</p>
      </section>

      <section className="auth-form-side">
        <div className="auth-mobile-bar">
          <Link className="auth-brand" to="/"><span className="auth-brand-mark"><Flag size={19} /></span><span>FinTrack</span></Link>
        </div>
        {mode === "login" && (
          <div className="auth-login-visual" aria-hidden="true">
            <div className="auth-wallet-graphic">
              <span className="wallet-card wallet-card-one" />
              <span className="wallet-card wallet-card-two" />
              <WalletCards size={50} />
              <span className="wallet-coin">F</span>
            </div>
          </div>
        )}
        <div className="auth-form-wrap">
          <Link className="auth-back-link" to="/"><ArrowLeft size={16} /> Back to home</Link>
          <div className="auth-heading">
            <span>{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}

