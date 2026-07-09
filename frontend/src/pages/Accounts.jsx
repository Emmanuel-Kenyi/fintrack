import { useState } from "react";
import { accountsApi } from "../api/resources";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

export default function Accounts() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", account_type: "CASH", currency: user?.preferred_currency || "UGX", balance: 0 });
  const { data, loading, error, reload } = useFetch(async () => unwrapList(await accountsApi.list()), []);
  if (loading) return <LoadingState />;

  async function submit(event) {
    event.preventDefault();
    try {
      await accountsApi.create(form);
      setForm({ ...form, name: "", balance: 0 });
      toast.show("Account created");
      reload();
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  return (
    <>
      <PageHeader title="Accounts" subtitle="Cash, bank, mobile money, and savings wallets" />
      <ErrorState message={error} />
      <form className="panel inline-form" onSubmit={submit}>
        <input placeholder="Account name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select value={form.account_type} onChange={(e) => setForm({ ...form, account_type: e.target.value })}><option>CASH</option><option>BANK</option><option>MOBILE_MONEY</option><option>SAVINGS</option></select>
        <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}><option>UGX</option><option>SSP</option><option>USD</option><option>KES</option></select>
        <input type="number" step="0.01" value={form.balance} onChange={(e) => setForm({ ...form, balance: e.target.value })} />
        <button className="primary-button">Add</button>
      </form>
      <div className="cards-grid">
        {data.map((account) => (
          <section className="panel account-card" key={account.id}>
            <span>{account.account_type}</span>
            <h2>{account.name}</h2>
            <strong>{formatMoney(account.balance, account.currency)}</strong>
          </section>
        ))}
      </div>
    </>
  );
}
