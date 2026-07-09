import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { reportsApi } from "../api/resources";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import useFetch from "../hooks/useFetch";

export default function Reports() {
  const monthly = useFetch(async () => (await reportsApi.monthlySummary()).data, []);
  const budgets = useFetch(async () => (await reportsApi.budgetPerformance()).data, []);
  if (monthly.loading || budgets.loading) return <LoadingState />;

  return (
    <>
      <PageHeader title="Reports" subtitle="Analytics for trends, budgets, and planning" />
      <section className="panel chart-panel">
        <h2>Monthly trend</h2>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={monthly.data || []} barGap={8} barCategoryGap="28%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: "rgba(15, 159, 110, 0.06)" }} />
            <Legend />
            <Bar dataKey="income" name="Income" fill="#0f9f6e" radius={[8, 8, 0, 0]} />
            <Bar dataKey="expenses" name="Expenses" fill="#d94f4f" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="panel">
        <h2>Budget performance</h2>
        <div className="table-wrap">
          <table><thead><tr><th>Category</th><th>Spent</th><th>Remaining</th><th>Status</th></tr></thead><tbody>
            {(budgets.data || []).map((budget) => <tr key={budget.id}><td>{budget.category_name}</td><td>{budget.spent_amount}</td><td>{budget.remaining_amount}</td><td>{budget.status}</td></tr>)}
          </tbody></table>
        </div>
      </section>
    </>
  );
}
