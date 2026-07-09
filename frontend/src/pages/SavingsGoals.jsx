import { useState } from "react";
import { savingsApi } from "../api/resources";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

export default function SavingsGoals() {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ title: "", target_amount: "", current_amount: 0, deadline: "" });
  const { data, loading, reload } = useFetch(async () => unwrapList(await savingsApi.list()), []);
  if (loading) return <LoadingState />;

  async function submit(event) {
    event.preventDefault();
    try {
      await savingsApi.create(form);
      setForm({ title: "", target_amount: "", current_amount: 0, deadline: "" });
      toast.show("Savings goal created");
      reload();
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  return (
    <>
      <PageHeader title="Savings goals" subtitle="Plan progress toward future purchases and reserves" />
      <form className="panel inline-form" onSubmit={submit}>
        <input placeholder="Goal title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input type="number" step="0.01" placeholder="Target" required value={form.target_amount} onChange={(e) => setForm({ ...form, target_amount: e.target.value })} />
        <input type="number" step="0.01" placeholder="Current" value={form.current_amount} onChange={(e) => setForm({ ...form, current_amount: e.target.value })} />
        <input type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
        <button className="primary-button">Add</button>
      </form>
      <div className="cards-grid">
        {data.map((goal) => (
          <section className="panel budget-card" key={goal.id}>
            <div><h2>{goal.title}</h2><span className="pill">{goal.status}</span></div>
            <progress value={Number(goal.current_amount)} max={Number(goal.target_amount)} />
            <p>{goal.progress_percentage}% funded by {goal.deadline}</p>
            <strong>{formatMoney(goal.current_amount, user?.preferred_currency)} / {formatMoney(goal.target_amount, user?.preferred_currency)}</strong>
          </section>
        ))}
      </div>
    </>
  );
}
