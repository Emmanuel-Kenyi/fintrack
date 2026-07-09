import { useMemo, useState } from "react";
import { Filter, Plus, RotateCcw, Search, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { accountsApi, categoriesApi, transactionsApi } from "../api/resources";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

const initialFilters = {
  search: "",
  type: "",
  account: "",
  category: "",
  start_date: "",
  end_date: "",
};

export default function Transactions() {
  const { user } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState(initialFilters);
  const [deletingId, setDeletingId] = useState(null);

  const params = useMemo(() => {
    return Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
  }, [filters]);

  const transactions = useFetch(async () => unwrapList(await transactionsApi.list(params)), [JSON.stringify(params)]);
  const accounts = useFetch(async () => unwrapList(await accountsApi.list()), []);
  const categories = useFetch(async () => unwrapList(await categoriesApi.list()), []);

  const loading = transactions.loading || accounts.loading || categories.loading;
  const data = transactions.data || [];
  const selectedTypeCategories = (categories.data || []).filter((category) => !filters.type || category.type === filters.type);

  const totals = data.reduce(
    (summary, tx) => {
      const amount = Number(tx.amount || 0);
      if (tx.transaction_type === "INCOME") summary.income += amount;
      if (tx.transaction_type === "EXPENSE") summary.expenses += amount;
      return summary;
    },
    { income: 0, expenses: 0 }
  );

  function updateFilter(name, value) {
    setFilters((current) => ({
      ...current,
      [name]: value,
      ...(name === "type" ? { category: "" } : {}),
    }));
  }

  async function deleteTransaction(tx) {
    const direction = tx.transaction_type === "INCOME" ? "subtract this income from" : "add this expense back to";
    const confirmed = confirm(`Delete "${tx.description}"? This will ${direction} the account balance.`);
    if (!confirmed) return;
    setDeletingId(tx.id);
    try {
      await transactionsApi.remove(tx.id);
      toast.show("Transaction deleted and balance adjusted");
      transactions.reload();
      accounts.reload();
    } catch (err) {
      toast.show(apiError(err), "error");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle="Search, filter, and review money movement across every account"
        actions={<Link className="primary-button" to="/transactions/new"><Plus size={18} /> Add transaction</Link>}
      />
      <ErrorState message={transactions.error || accounts.error || categories.error} />

      <div className="stats-grid compact-stats">
        <StatCard label="Filtered income" value={formatMoney(totals.income, user?.preferred_currency)} icon={TrendingUp} tone="green" />
        <StatCard label="Filtered expenses" value={formatMoney(totals.expenses, user?.preferred_currency)} icon={TrendingDown} tone="red" />
        <StatCard label="Net movement" value={formatMoney(totals.income - totals.expenses, user?.preferred_currency)} icon={Wallet} tone="blue" />
      </div>

      <section className="panel transaction-filter-panel">
        <div className="section-heading">
          <div><Filter size={18} /><h2>Filters</h2></div>
          <button className="ghost-button" type="button" onClick={() => setFilters(initialFilters)}><RotateCcw size={16} /> Reset</button>
        </div>
        <div className="transaction-filters">
          <label className="search-field">Search
            <span><Search size={17} /><input placeholder="Description or notes" value={filters.search} onChange={(e) => updateFilter("search", e.target.value)} /></span>
          </label>
          <label>Type
            <select value={filters.type} onChange={(e) => updateFilter("type", e.target.value)}>
              <option value="">All types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
          </label>
          <label>Account
            <select value={filters.account} onChange={(e) => updateFilter("account", e.target.value)}>
              <option value="">All accounts</option>
              {(accounts.data || []).map((account) => <option key={account.id} value={account.id}>{account.name}</option>)}
            </select>
          </label>
          <label>Category
            <select value={filters.category} onChange={(e) => updateFilter("category", e.target.value)}>
              <option value="">All categories</option>
              {selectedTypeCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>From
            <input type="date" value={filters.start_date} onChange={(e) => updateFilter("start_date", e.target.value)} />
          </label>
          <label>To
            <input type="date" value={filters.end_date} onChange={(e) => updateFilter("end_date", e.target.value)} />
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><h2>Transaction history</h2></div>
          <span className="record-count">{data.length} records</span>
        </div>
        {!data.length ? <EmptyState title="No transactions match these filters" action={<Link className="secondary-button" to="/transactions/new">Add transaction</Link>} /> : (
          <>
            <div className="activity-list">
              {data.map((tx) => (
                <Link className="activity-card" key={tx.id} to={`/transactions/${tx.id}/edit`}>
                  <div className={`activity-icon ${tx.transaction_type.toLowerCase()}`}>{tx.transaction_type === "INCOME" ? <TrendingUp size={18} /> : <TrendingDown size={18} />}</div>
                  <div className="activity-main">
                    <div className="activity-title-row">
                      <strong>{tx.description}</strong>
                      <span className={tx.transaction_type === "INCOME" ? "positive" : "negative"}>{formatMoney(tx.amount, user?.preferred_currency)}</span>
                    </div>
                    <div className="activity-meta">
                      <span>{tx.account_name}</span>
                      <span>{tx.category_name}</span>
                      <span>{tx.date}</span>
                    </div>
                    {tx.notes && <small className="table-note">{tx.notes}</small>}
                  </div>
                </Link>
              ))}
            </div>
            <div className="table-wrap desktop-transaction-table">
              <table>
                <thead><tr><th>Description</th><th>Type</th><th>Account</th><th>Category</th><th>Date</th><th>Amount</th><th /></tr></thead>
                <tbody>
                  {data.map((tx) => (
                    <tr key={tx.id}>
                      <td><strong>{tx.description}</strong>{tx.notes && <small className="table-note">{tx.notes}</small>}</td>
                      <td><span className={`pill ${tx.transaction_type.toLowerCase()}`}>{tx.transaction_type}</span></td>
                      <td>{tx.account_name}</td>
                      <td>{tx.category_name}</td>
                      <td>{tx.date}</td>
                      <td className={tx.transaction_type === "INCOME" ? "positive" : "negative"}>{formatMoney(tx.amount, user?.preferred_currency)}</td>
                      <td>
                        <div className="table-actions">
                          <Link className="table-action" to={`/transactions/${tx.id}/edit`}>Edit</Link>
                          <button className="table-delete" type="button" disabled={deletingId === tx.id} onClick={() => deleteTransaction(tx)}><Trash2 size={15} /> {deletingId === tx.id ? "Deleting" : "Delete"}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}