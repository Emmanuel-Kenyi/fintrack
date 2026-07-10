import { ArrowDownCircle, ArrowUpCircle, CreditCard, PiggyBank, Plus, Target, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Bar, BarChart } from "recharts";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { reportsApi } from "../api/resources";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import { formatMoney } from "../utils/formatters";

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(async () => (await reportsApi.dashboard()).data, []);
  if (loading) return <LoadingState />;

  const categoryData = data?.expenses_by_category?.map((item) => ({
    name: item.category__name,
    value: Number(item.total),
    color: item.category__color,
  })) || [];
  const recentTransactions = data?.recent_transactions || [];
  const monthlyData = data?.monthly_income_vs_expenses || [];
  const mobileMonthlyData = monthlyData.slice(-6);
  const accountCount = data?.account_balances?.length || 0;
  const hasTransactions = recentTransactions.length > 0;
  const hasBudgets = Number(data?.active_budgets || 0) > 0;
  const hasMonthlyData = monthlyData.length > 0;
  const hasCategoryData = categoryData.length > 0;
  const expenseTotal = categoryData.reduce((sum, item) => sum + item.value, 0);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Your money at a glance" />
      <ErrorState message={error} />


      <section className="quick-actions-panel">
        <Link className="quick-action income" to="/transactions/new"><ArrowDownCircle size={22} /><span>Add income</span><small>Record money received</small></Link>
        <Link className="quick-action expense" to="/transactions/new"><ArrowUpCircle size={22} /><span>Add expense</span><small>Track spending</small></Link>
        <Link className="quick-action account" to="/accounts"><Wallet size={22} /><span>Add account</span><small>Cash, bank, mobile money</small></Link>
        <Link className="quick-action budget" to="/budgets"><Target size={22} /><span>Create budget</span><small>Set monthly limits</small></Link>
      </section>

      {(!accountCount || !hasTransactions || !hasBudgets) && (
        <section className="setup-guide panel">
          <div>
            <h2>Finish setting up FinTrack</h2>
            <p>Start with the basics so your dashboard, reports, and budget alerts become useful.</p>
          </div>
          <div className="setup-steps">
            <Link className={accountCount ? "setup-step done" : "setup-step"} to="/accounts"><span>{accountCount ? "OK" : "1"}</span><strong>Create your first account</strong><small>{accountCount ? `${accountCount} account${accountCount === 1 ? "" : "s"} ready` : "Add Cash, Bank, or Mobile Money"}</small></Link>
            <Link className={hasTransactions ? "setup-step done" : "setup-step"} to="/transactions/new"><span>{hasTransactions ? "OK" : "2"}</span><strong>Record income or expense</strong><small>{hasTransactions ? "Transactions are flowing" : "Add salary, business income, or spending"}</small></Link>
            <Link className={hasBudgets ? "setup-step done" : "setup-step"} to="/budgets"><span>{hasBudgets ? "OK" : "3"}</span><strong>Create a monthly budget</strong><small>{hasBudgets ? "Budget tracking is active" : "Control food, rent, transport, and more"}</small></Link>
          </div>
        </section>
      )}

      <div className="stats-grid">
        <StatCard label="Total income" value={formatMoney(data?.total_income, user?.preferred_currency)} icon={TrendingUp} tone="green" />
        <StatCard label="Total expenses" value={formatMoney(data?.total_expenses, user?.preferred_currency)} icon={TrendingDown} tone="red" />
        <StatCard label="Current balance" value={formatMoney(data?.current_balance, user?.preferred_currency)} icon={PiggyBank} tone="blue" />
        <StatCard label="Active budgets" value={data?.active_budgets || 0} icon={CreditCard} tone="gray" />
      </div>
      <div className="two-column dashboard-chart-grid">
        <section className="panel chart-panel cashflow-chart-panel">
          <div className="chart-heading"><div><h2>Income vs expenses</h2><small>Last 6 months on phone</small></div><span className="chart-pill">Monthly</span></div>
          {hasMonthlyData ? (
            <>
              <div className="desktop-chart">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={monthlyData} barGap={8} barCategoryGap="28%">
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} />
                    <YAxis axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(15, 159, 110, 0.06)" }} />
                    <Bar dataKey="income" name="Income" fill="#0f9f6e" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#d94f4f" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mobile-chart">
                <ResponsiveContainer width="100%" height={230}>
                  <BarChart data={mobileMonthlyData} barGap={4} barCategoryGap="20%" margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} interval={0} tick={{ fontSize: 10 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                    <Tooltip cursor={{ fill: "rgba(15, 159, 110, 0.06)" }} />
                    <Bar dataKey="income" name="Income" fill="#0f9f6e" radius={[6, 6, 0, 0]} maxBarSize={18} />
                    <Bar dataKey="expenses" name="Expenses" fill="#d94f4f" radius={[6, 6, 0, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend-row"><span><i className="income-dot" /> Income</span><span><i className="expense-dot" /> Expenses</span></div>
            </>
          ) : <EmptyState title="No monthly activity yet" action={<Link className="secondary-button" to="/transactions/new"><Plus size={17} /> Add transaction</Link>} />}
        </section>
        <section className="panel chart-panel expense-chart-panel">
          <div className="chart-heading"><div><h2>Expenses by category</h2><small>Top spending areas</small></div></div>
          {hasCategoryData ? (
            <div className="donut-layout phone-donut-layout">
              <div className="donut-chart-wrap">
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={64} outerRadius={92} paddingAngle={3}>
                      {categoryData.map((entry) => <Cell key={entry.name} fill={entry.color || "#0f9f6e"} />)}
                    </Pie>
                    <Tooltip formatter={(value) => formatMoney(value, user?.preferred_currency)} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><span>Total</span><strong>{formatMoney(expenseTotal, user?.preferred_currency)}</strong></div>
              </div>
              <div className="donut-legend phone-donut-legend">
                {categoryData.slice(0, 5).map((item) => {
                  const percent = expenseTotal > 0 ? Math.round((item.value / expenseTotal) * 100) : 0;
                  return <div key={item.name}><span style={{ background: item.color || "#0f9f6e" }} /><strong>{item.name}</strong><small>{formatMoney(item.value, user?.preferred_currency)}</small><em>{percent}%</em></div>;
                })}
              </div>
            </div>
          ) : <EmptyState title="No expense categories yet" action={<Link className="secondary-button" to="/transactions/new"><Plus size={17} /> Add expense</Link>} />}
        </section>
      </div>
      <section className="panel">
        <div className="section-heading">
          <div><h2>Recent transactions</h2></div>
          <Link className="table-action" to="/transactions">View all</Link>
        </div>
        {!hasTransactions ? <EmptyState title="No transactions yet" action={<Link className="primary-button" to="/transactions/new"><Plus size={17} /> Add your first transaction</Link>} /> : (
          <div className="table-wrap">
            <table>
              <tbody>
                {recentTransactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.description}</td>
                    <td>{tx.category_name}</td>
                    <td>{tx.date}</td>
                    <td className={tx.transaction_type === "INCOME" ? "positive" : "negative"}>{formatMoney(tx.amount, user?.preferred_currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}