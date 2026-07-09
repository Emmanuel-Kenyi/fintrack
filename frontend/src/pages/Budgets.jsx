import { AlertTriangle, CheckCircle2, Plus, TrendingUp } from "lucide-react";
import { useState } from "react";
import { budgetsApi, categoriesApi } from "../api/resources";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

export default function Budgets() {
  const { user } = useAuth();
  const toast = useToast();
  const now = new Date();
  const [form, setForm] = useState({ category: "", amount: "", month: now.getMonth() + 1, year: now.getFullYear(), alert_threshold: 80 });
  const budgets = useFetch(async () => unwrapList(await budgetsApi.list()), []);
  const categories = useFetch(async () => unwrapList(await categoriesApi.list()), []);
  if (budgets.loading || categories.loading) return <LoadingState />;

  async function submit(event) {
    event.preventDefault();
    try {
      await budgetsApi.create({ ...form, category: Number(form.category), amount: Number(form.amount) });
      setForm({ ...form, category: "", amount: "" });
      toast.show("Budget saved");
      budgets.reload();
    } catch (err) {
      toast.show(apiError(err), "error");
    }
  }

  const budgetList = budgets.data || [];
  const totalLimit = budgetList.reduce((sum, budget) => sum + Number(budget.amount || 0), 0);
  const totalSpent = budgetList.reduce((sum, budget) => sum + Number(budget.spent_amount || 0), 0);
  const totalRemaining = budgetList.reduce((sum, budget) => sum + Number(budget.remaining_amount || 0), 0);
  const overBudgetCount = budgetList.filter((budget) => String(budget.status).toLowerCase() === "exceeded").length;
  const overallPercentage = totalLimit > 0 ? Math.min(Math.round((totalSpent / totalLimit) * 100), 999) : 0;
  const expenseCategories = categories.data.filter((category) => category.type === "EXPENSE");

  return (
    <>
      <PageHeader title="Budgets" subtitle="Monthly guardrails by expense category" />
      <form className="panel inline-form" onSubmit={submit}>
        <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="">Category</option>{expenseCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        <input type="number" step="0.01" placeholder="Amount" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <input type="number" min="1" max="12" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} />
        <input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
        <input type="number" min="1" max="100" value={form.alert_threshold} onChange={(e) => setForm({ ...form, alert_threshold: e.target.value })} />
        <button className="primary-button">Add</button>
      </form>
      <div className="cards-grid">
        {budgets.data.map((budget) => {
          const spent = Number(budget.spent_amount || 0);
          const amount = Number(budget.amount || 0);
          const percentage = amount > 0 ? Math.min(Math.round((spent / amount) * 100), 999) : 0;
          const width = Math.min(percentage, 100);
          const status = budget.status.toLowerCase();
          return (
            <section className={`panel budget-card budget-${status}`} key={budget.id}>
              <div className="budget-card-head"><h2>{budget.category_name}</h2><span className={`pill ${status}`}>{budget.status}</span></div>
              <div className="budget-progress-head"><span>{percentage}% used</span><strong>{formatMoney(budget.remaining_amount, user?.preferred_currency)} remaining</strong></div>
              <div className="budget-progress"><span style={{ width: `${width}%` }} /></div>
              <p>{formatMoney(budget.spent_amount, user?.preferred_currency)} spent of {formatMoney(budget.amount, user?.preferred_currency)}</p>
              <small>{status === "safe" ? "You are within budget." : status === "warning" ? "You are close to your alert threshold." : "This category is over budget."}</small>
            </section>
          );
        })}
      </div>
    </>
  );
}