import { useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, PiggyBank, Plus, Trash2, TrendingDown, TrendingUp } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { accountsApi, categoriesApi, transactionsApi } from "../api/resources";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { apiError, formatMoney, unwrapList } from "../utils/formatters";

export default function TransactionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({
    account: "",
    category: "",
    transaction_type: "EXPENSE",
    amount: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
    is_recurring: false,
    recurring_frequency: "",
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [accountRes, categoryRes] = await Promise.all([accountsApi.list(), categoriesApi.list()]);
        setAccounts(unwrapList(accountRes));
        setCategories(unwrapList(categoryRes));
        if (id) {
          const { data } = await transactionsApi.get(id);
          setForm({
            ...data,
            account: data.account || "",
            category: data.category || "",
            amount: data.amount || "",
            recurring_frequency: data.recurring_frequency || "",
          });
        }
      } catch (err) {
        setError(apiError(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const visibleCategories = useMemo(
    () => categories.filter((category) => category.type === form.transaction_type),
    [categories, form.transaction_type]
  );
  const selectedAccount = accounts.find((account) => String(account.id) === String(form.account));
  const selectedCategory = visibleCategories.find((category) => String(category.id) === String(form.category));
  const amount = Number(form.amount || 0);
  const currentBalance = Number(selectedAccount?.balance || 0);
  const balanceAfter = selectedAccount
    ? form.transaction_type === "INCOME"
      ? currentBalance + amount
      : currentBalance - amount
    : 0;
  const hasCategories = visibleCategories.length > 0;
  const canSave = Boolean(form.account && form.category && form.description.trim() && amount > 0 && form.date && (!form.is_recurring || form.recurring_frequency));

  function setType(transaction_type) {
    setForm((current) => ({ ...current, transaction_type, category: "" }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      amount,
      account: Number(form.account),
      category: Number(form.category),
      recurring_frequency: form.is_recurring ? form.recurring_frequency : "",
    };
    try {
      if (id) await transactionsApi.update(id, payload);
      else await transactionsApi.create(payload);
      toast.show(form.transaction_type === "INCOME" ? "Income recorded" : "Expense recorded");
      navigate("/transactions");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  }


  async function deleteTransaction() {
    if (!id) return;
    const direction = form.transaction_type === "INCOME" ? "subtract this income from" : "add this expense back to";
    const confirmed = confirm(`Delete "${form.description}"? This will ${direction} the account balance.`);
    if (!confirmed) return;
    setDeleting(true);
    setError("");
    try {
      await transactionsApi.remove(id);
      toast.show("Transaction deleted and balance adjusted");
      navigate("/transactions");
    } catch (err) {
      setError(apiError(err));
    } finally {
      setDeleting(false);
    }
  }
  if (loading) return <LoadingState />;

  return (
    <>
      <PageHeader
        title={id ? "Edit transaction" : "Add transaction"}
        subtitle="Choose the account, category, amount, and date for this money movement"
        actions={<div className="page-actions"><Link className="secondary-button" to="/transactions"><ArrowLeft size={17} /> Back</Link>{id && <button className="danger-button" type="button" disabled={deleting} onClick={deleteTransaction}><Trash2 size={17} /> {deleting ? "Deleting..." : "Delete"}</button>}</div>}
      />
      <ErrorState message={error} />

      {!accounts.length ? (
        <section className="panel">
          <EmptyState title="Create an account before adding transactions" action={<Link className="primary-button" to="/accounts"><Plus size={17} /> Add account</Link>} />
        </section>
      ) : !hasCategories ? (
        <section className="panel">
          <EmptyState title={`No ${form.transaction_type.toLowerCase()} categories found`} />
        </section>
      ) : (
        <div className="transaction-form-layout">
          <form className="panel transaction-form" onSubmit={submit}>
            <div className="type-toggle" role="group" aria-label="Transaction type">
              <button type="button" className={form.transaction_type === "EXPENSE" ? "active expense" : ""} onClick={() => setType("EXPENSE")}><TrendingDown size={17} /> Expense</button>
              <button type="button" className={form.transaction_type === "INCOME" ? "active income" : ""} onClick={() => setType("INCOME")}><TrendingUp size={17} /> Income</button>
            </div>

            <div className="form-grid wide-form">
              <label>Account
                <select required value={form.account} onChange={(e) => setForm({ ...form, account: e.target.value })}>
                  <option value="">Select account</option>
                  {accounts.map((account) => <option key={account.id} value={account.id}>{account.name} - {formatMoney(account.balance, account.currency)}</option>)}
                </select>
              </label>
              <label>Category
                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Select category</option>
                  {visibleCategories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </label>
              <label>Amount
                <input type="number" min="0.01" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </label>
              <label>Date
                <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </label>
              <label className="span-2">Description
                <input required placeholder={form.transaction_type === "INCOME" ? "Salary, client payment, business income" : "Lunch, rent, transport fare"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>
              <label className="span-2">Notes
                <textarea placeholder="Optional details" value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </label>
              <label className="checkbox"><input type="checkbox" checked={form.is_recurring} onChange={(e) => setForm({ ...form, is_recurring: e.target.checked, recurring_frequency: e.target.checked ? form.recurring_frequency : "" })} /> Recurring transaction</label>
              {form.is_recurring && <label>Frequency<select required value={form.recurring_frequency || ""} onChange={(e) => setForm({ ...form, recurring_frequency: e.target.value })}><option value="">Select</option><option>DAILY</option><option>WEEKLY</option><option>MONTHLY</option><option>YEARLY</option></select></label>}
            </div>

            <button className="primary-button save-transaction" disabled={!canSave || saving}>{saving ? "Saving..." : "Save transaction"}</button>
          </form>

          <aside className="panel transaction-preview">
            <div className={`preview-impact ${form.transaction_type.toLowerCase()}`}>
              {form.transaction_type === "INCOME" ? <TrendingUp size={22} /> : <TrendingDown size={22} />}
              <div>
                <span>{form.transaction_type === "INCOME" ? "Income increases balance" : "Expense reduces balance"}</span>
                <strong>{formatMoney(amount, selectedAccount?.currency || user?.preferred_currency)}</strong>
              </div>
            </div>
            <div className="preview-row"><span>Account</span><strong>{selectedAccount?.name || "Not selected"}</strong></div>
            <div className="preview-row"><span>Current balance</span><strong>{selectedAccount ? formatMoney(currentBalance, selectedAccount.currency) : "-"}</strong></div>
            <div className="preview-row"><span>After saving</span><strong className={balanceAfter < 0 ? "negative" : "positive"}>{selectedAccount ? formatMoney(balanceAfter, selectedAccount.currency) : "-"}</strong></div>
            <div className="preview-row"><span>Category</span><strong>{selectedCategory?.name || "Not selected"}</strong></div>
            {balanceAfter < 0 && form.transaction_type === "EXPENSE" && (
              <div className="warning-box"><AlertCircle size={18} /> This expense will make the selected account balance negative.</div>
            )}
            {canSave && <div className="ready-box"><CheckCircle2 size={18} /> Ready to save</div>}
            <div className="preview-tip"><PiggyBank size={18} /> Add income first if this is a new account with no opening balance.</div>
          </aside>
        </div>
      )}
    </>
  );
}