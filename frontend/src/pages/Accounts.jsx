import { Banknote, Landmark, Plus, PiggyBank, Smartphone, Wallet } from "lucide-react";
import { useState } from "react";
import { accountsApi } from "../api/resources";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

const accountTypes = [
  { value: "CASH", label: "Cash", icon: Banknote },
  { value: "BANK", label: "Bank", icon: Landmark },
  { value: "MOBILE_MONEY", label: "Mobile money", icon: Smartphone },
  { value: "SAVINGS", label: "Savings", icon: PiggyBank },
];

export default function Accounts() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", account_type: "CASH", currency: user?.preferred_currency || "UGX", balance: 0 });
  const { data, loading, error, reload } = useFetch(async () => unwrapList(await accountsApi.list()), []);
  if (loading) return <LoadingState />;

  async function submit(event) {
    event.preventDefault();
    try {
      await accountsApi.create({ ...form, balance: Number(form.balance) });
      setForm({ ...form, name: "", balance: 0 });
      toast.show("Account created");
      reload();
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  const accounts = data || [];
  const preferredCurrency = user?.preferred_currency || "UGX";
  const preferredBalance = accounts.filter((account) => account.currency === preferredCurrency).reduce((sum, account) => sum + Number(account.balance || 0), 0);
  const currencies = [...new Set(accounts.map((account) => account.currency))];

  return (
    <div className="accounts-page">
      <PageHeader title="Accounts" subtitle="Organize where your money is held" />
      <ErrorState message={error} />

      <div className="accounts-workspace">
        <aside className="accounts-sidebar">
          <section className="panel accounts-summary-panel">
            <div className="accounts-summary-heading"><span className="account-type-icon"><Wallet size={20} /></span><div><small>Account overview</small><h2>{accounts.length} account{accounts.length === 1 ? "" : "s"}</h2></div></div>
            <strong>{formatMoney(preferredBalance, preferredCurrency)}</strong>
            <p>Total held in your preferred currency</p>
            <div className="accounts-summary-stats"><span><small>Account types</small><strong>{new Set(accounts.map((account) => account.account_type)).size}</strong></span><span><small>Currencies</small><strong>{currencies.length || 0}</strong></span></div>
          </section>

          <form className="panel account-create-form" onSubmit={submit}>
            <div className="form-title"><Plus size={19} /><div><h2>Add account</h2><p>Create a place to track money</p></div></div>
            <label>Account name<input placeholder="e.g. Main wallet" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label>Account type<select value={form.account_type} onChange={(event) => setForm({ ...form, account_type: event.target.value })}>{accountTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></label>
            <div className="account-form-row"><label>Currency<select value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}><option>UGX</option><option>SSP</option><option>USD</option><option>KES</option></select></label><label>Opening balance<input type="number" step="0.01" value={form.balance} onChange={(event) => setForm({ ...form, balance: event.target.value })} /></label></div>
            <button className="primary-button"><Plus size={17} /> Save account</button>
          </form>
        </aside>

        <main className="account-groups">
          {!accounts.length && <section className="panel accounts-empty"><Wallet size={25} /><h2>No accounts yet</h2><p>Add cash, bank, mobile money, or savings accounts to begin tracking balances.</p></section>}
          {accountTypes.map(({ value, label, icon: Icon }) => {
            const matchingAccounts = accounts.filter((account) => account.account_type === value);
            if (!matchingAccounts.length) return null;
            return (
              <section className="account-type-group" key={value}>
                <div className="account-group-heading"><span className="account-type-icon"><Icon size={19} /></span><div><h2>{label}</h2><p>{matchingAccounts.length} account{matchingAccounts.length === 1 ? "" : "s"}</p></div></div>
                <div className="account-card-grid">
                  {matchingAccounts.map((account) => (
                    <article className="panel account-card account-card-organized" key={account.id}>
                      <div className="account-card-top"><span className="account-type-icon"><Icon size={18} /></span><span>{account.currency}</span></div>
                      <div><small>{label}</small><h3>{account.name}</h3></div>
                      <strong>{formatMoney(account.balance, account.currency)}</strong>
                      <p>Current balance</p>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </main>
      </div>
    </div>
  );
}
