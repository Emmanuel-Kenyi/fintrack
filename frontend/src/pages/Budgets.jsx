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
  const attentionBudgets = budgetList.filter((budget) => ["warning", "exceeded"].includes(String(budget.status).toLowerCase()));
  const onTrackBudgets = budgetList.filter((budget) => !["warning", "exceeded"].includes(String(budget.status).toLowerCase()));
  const periodLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(Number(form.year), Number(form.month) - 1));

  function renderBudgetCard(budget) {
    const spent = Number(budget.spent_amount || 0);
    const amount = Number(budget.amount || 0);
    const percentage = amount > 0 ? Math.min(Math.round((spent / amount) * 100), 999) : 0;
    const width = Math.min(percentage, 100);
    const status = String(budget.status).toLowerCase();
    return (
      <article className={`panel budget-card budget-${status}`} key={budget.id}>
        <div className="budget-card-head"><div><small>Expense category</small><h3>{budget.category_name}</h3></div><span className={`pill ${status}`}>{budget.status}</span></div>
        <div className="budget-progress-head"><span>{percentage}% used</span><strong>{formatMoney(budget.remaining_amount, user?.preferred_currency)} remaining</strong></div>
        <div className="budget-progress"><span style={{ width: `${width}%` }} /></div>
        <div className="budget-card-values"><span><small>Spent</small><strong>{formatMoney(budget.spent_amount, user?.preferred_currency)}</strong></span><span><small>Limit</small><strong>{formatMoney(budget.amount, user?.preferred_currency)}</strong></span></div>
        <p>{status === "safe" ? "Spending is comfortably within this limit." : status === "warning" ? "Spending is approaching the alert threshold." : "Spending has exceeded this budget limit."}</p>
      </article>
    );
  }

  return (
    <div className="budgets-page">
      <PageHeader title="Budgets" subtitle="Plan spending limits and see what needs attention" />
      <div className="budget-workspace">
        <aside className="budget-sidebar">
          <section className="panel budget-summary-panel">
            <div className="budget-summary-heading"><div><span>Budget overview</span><h2>{periodLabel}</h2></div><TrendingUp size={20} /></div>
            <strong className="budget-summary-total">{formatMoney(totalRemaining, user?.preferred_currency)}</strong>
            <small>remaining from {formatMoney(totalLimit, user?.preferred_currency)}</small>
            <div className="budget-progress"><span style={{ width: `${Math.min(overallPercentage, 100)}%` }} /></div>
            <div className="budget-summary-metrics"><span><small>Spent</small><strong>{formatMoney(totalSpent, user?.preferred_currency)}</strong></span><span><small>Used</small><strong>{overallPercentage}%</strong></span><span><small>Over limit</small><strong>{overBudgetCount}</strong></span></div>
          </section>
          <form className="panel budget-create-form" onSubmit={submit}>
            <div className="form-title"><Plus size={19} /><div><h2>Create budget</h2><p>Add a monthly category limit</p></div></div>
            <label>Category<select required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="">Select category</option>{expenseCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label>Budget limit<input type="number" min="0.01" step="0.01" placeholder="0.00" required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /></label>
            <div className="budget-period-fields"><label>Month<input type="number" min="1" max="12" value={form.month} onChange={(event) => setForm({ ...form, month: event.target.value })} /></label><label>Year<input type="number" min="2020" value={form.year} onChange={(event) => setForm({ ...form, year: event.target.value })} /></label></div>
            <label>Alert me at <span>{form.alert_threshold}%</span><input type="range" min="1" max="100" value={form.alert_threshold} onChange={(event) => setForm({ ...form, alert_threshold: event.target.value })} /></label>
            <button className="primary-button"><Plus size={17} /> Save budget</button>
          </form>
        </aside>
        <main className="budget-groups">
          {!budgetList.length && <section className="panel budget-empty"><Plus size={24} /><h2>No budgets yet</h2><p>Create a category limit to start tracking monthly spending.</p></section>}
          {!!attentionBudgets.length && <section className="budget-status-group"><div className="budget-group-heading"><span className="budget-group-icon attention"><AlertTriangle size={18} /></span><div><h2>Needs attention</h2><p>{attentionBudgets.length} budget{attentionBudgets.length === 1 ? "" : "s"} close to or over the limit</p></div></div><div className="budget-card-grid">{attentionBudgets.map(renderBudgetCard)}</div></section>}
          {!!onTrackBudgets.length && <section className="budget-status-group"><div className="budget-group-heading"><span className="budget-group-icon"><CheckCircle2 size={18} /></span><div><h2>On track</h2><p>{onTrackBudgets.length} budget{onTrackBudgets.length === 1 ? "" : "s"} within the planned limit</p></div></div><div className="budget-card-grid">{onTrackBudgets.map(renderBudgetCard)}</div></section>}
        </main>
      </div>
    </div>
  );
}
