import { useEffect, useState } from "react";
import { createTransaction, deleteTransaction, getDashboard, saveBudget } from "./api";
import { CATEGORIES } from "./constants";
import { exportTransactionsToExcel, formatCompact, formatCurrency } from "./utils";

const emptyTransaction = {
  type: "expense",
  title: "",
  category: CATEGORIES.expense[0],
  amount: "",
  date: new Date().toISOString().split("T")[0]
};

const emptyBudget = {
  category: CATEGORIES.expense[0],
  limit: ""
};

const demoTransactions = [
  { title: "Salary", type: "income", category: "Salary", amount: 85000, date: `${new Date().getFullYear()}-01-03` },
  { title: "Rent", type: "expense", category: "Housing", amount: 22000, date: `${new Date().getFullYear()}-01-05` },
  { title: "Groceries", type: "expense", category: "Food", amount: 6200, date: `${new Date().getFullYear()}-01-11` },
  { title: "Cab rides", type: "expense", category: "Transport", amount: 2400, date: `${new Date().getFullYear()}-02-08` },
  { title: "Streaming", type: "expense", category: "Entertainment", amount: 999, date: `${new Date().getFullYear()}-02-12` },
  { title: "Freelance Project", type: "income", category: "Freelance", amount: 18000, date: `${new Date().getFullYear()}-02-16` },
  { title: "Doctor Visit", type: "expense", category: "Health", amount: 3200, date: `${new Date().getFullYear()}-03-04` },
  { title: "Flight Booking", type: "expense", category: "Travel", amount: 14500, date: `${new Date().getFullYear()}-03-14` },
  { title: "Course Fee", type: "expense", category: "Education", amount: 5400, date: `${new Date().getFullYear()}-04-02` },
  { title: "Dining Out", type: "expense", category: "Food", amount: 4100, date: `${new Date().getFullYear()}-04-12` }
];

const demoBudgets = [
  { category: "Food", limit: 10000 },
  { category: "Transport", limit: 5000 },
  { category: "Entertainment", limit: 3000 },
  { category: "Travel", limit: 12000 },
  { category: "Housing", limit: 22000 }
];

export default function App() {
  const [dashboard, setDashboard] = useState({
    transactions: [],
    budgets: [],
    summary: { income: 0, expense: 0, net: 0 },
    monthlyChart: [],
    yearlyChart: [],
    alerts: [],
    insights: []
  });
  const [transactionForm, setTransactionForm] = useState(emptyTransaction);
  const [budgetForm, setBudgetForm] = useState(emptyBudget);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");
      const data = await getDashboard();
      setDashboard(data);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleTransactionSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await createTransaction({
        ...transactionForm,
        amount: Number(transactionForm.amount)
      });
      setTransactionForm({
        ...emptyTransaction,
        date: new Date().toISOString().split("T")[0]
      });
      await loadDashboard();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBudgetSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await saveBudget({
        category: budgetForm.category,
        limit: Number(budgetForm.limit)
      });
      setBudgetForm(emptyBudget);
      await loadDashboard();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(transactionId) {
    try {
      await deleteTransaction(transactionId);
      await loadDashboard();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function loadDemoData() {
    if (dashboard.transactions.length) return;

    try {
      setSubmitting(true);
      await Promise.all(demoTransactions.map((transaction) => createTransaction(transaction)));
      await Promise.all(demoBudgets.map((budget) => saveBudget(budget)));
      await loadDashboard();
    } catch (demoError) {
      setError(demoError.message);
    } finally {
      setSubmitting(false);
    }
  }

  const categoryOptions = CATEGORIES[transactionForm.type];

  useEffect(() => {
    setTransactionForm((current) => ({
      ...current,
      category: CATEGORIES[current.type][0]
    }));
  }, [transactionForm.type]);

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Expense Tracker with Analytics</p>
          <h1>Track every rupee. Spot patterns before they become problems.</h1>
          <p className="hero-copy">
            Log income and expenses, monitor category budgets, review monthly and yearly trends,
            export your data, and get AI-style insights from your spending behavior.
          </p>
          {error ? <p className="error-banner">{error}</p> : null}
        </div>
        <div className="hero-card">
          <p>Live snapshot</p>
          <h2>{formatCurrency(dashboard.summary.net)}</h2>
          <span>
            {dashboard.summary.net >= 0
              ? "You are spending within your total income."
              : "Your expenses are ahead of income right now."}
          </span>
        </div>
      </header>

      <main className="dashboard">
        <section className="panel input-panel">
          <div className="panel-heading">
            <div>
              <h2>Add Transaction</h2>
              <p>Stored in MongoDB through the Express API.</p>
            </div>
          </div>
          <form className="transaction-form" onSubmit={handleTransactionSubmit}>
            <label>
              Type
              <select
                value={transactionForm.type}
                onChange={(event) => {
                  const nextType = event.target.value;
                  setTransactionForm((current) => ({
                    ...current,
                    type: nextType,
                    category: CATEGORIES[nextType][0]
                  }));
                }}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
            <label>
              Title
              <input
                value={transactionForm.title}
                onChange={(event) => setTransactionForm({ ...transactionForm, title: event.target.value })}
                type="text"
                maxLength="40"
                placeholder="Groceries, Salary, Rent..."
                required
              />
            </label>
            <label>
              Category
              <select
                value={transactionForm.category}
                onChange={(event) => setTransactionForm({ ...transactionForm, category: event.target.value })}
              >
                {categoryOptions.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Amount
              <input
                value={transactionForm.amount}
                onChange={(event) => setTransactionForm({ ...transactionForm, amount: event.target.value })}
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                required
              />
            </label>
            <label>
              Date
              <input
                value={transactionForm.date}
                onChange={(event) => setTransactionForm({ ...transactionForm, date: event.target.value })}
                type="date"
                required
              />
            </label>
            <button type="submit" className="primary-btn" disabled={submitting}>
              Save Transaction
            </button>
          </form>
        </section>

        <section className="panel budget-panel">
          <div className="panel-heading">
            <div>
              <h2>Budget Targets</h2>
              <p>Monthly limits by category for alerting.</p>
            </div>
          </div>
          <form className="budget-form" onSubmit={handleBudgetSubmit}>
            <label>
              Category
              <select
                value={budgetForm.category}
                onChange={(event) => setBudgetForm({ ...budgetForm, category: event.target.value })}
              >
                {CATEGORIES.expense.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Monthly Budget
              <input
                value={budgetForm.limit}
                onChange={(event) => setBudgetForm({ ...budgetForm, limit: event.target.value })}
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                required
              />
            </label>
            <button type="submit" className="secondary-btn" disabled={submitting}>
              Set Budget
            </button>
          </form>
          <div className="budget-list">
            {dashboard.budgets.length ? (
              dashboard.budgets.map((budget) => (
                <article key={budget._id} className="budget-item">
                  <div>
                    <strong>{budget.category}</strong>
                    <div className="budget-meta">{formatCurrency(budget.limit)} monthly limit</div>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">No budgets yet. Set a monthly target for an expense category.</div>
            )}
          </div>
        </section>

        <section className="stats-grid">
          <article className="panel stat-card">
            <span>Total Income</span>
            <strong>{formatCurrency(dashboard.summary.income)}</strong>
          </article>
          <article className="panel stat-card">
            <span>Total Expense</span>
            <strong>{formatCurrency(dashboard.summary.expense)}</strong>
          </article>
          <article className="panel stat-card">
            <span>Net Balance</span>
            <strong>{formatCurrency(dashboard.summary.net)}</strong>
          </article>
          <article className="panel stat-card">
            <span>Budget Alerts</span>
            <strong>{dashboard.alerts.length}</strong>
          </article>
        </section>

        <section className="panel alert-panel">
          <div className="panel-heading">
            <div>
              <h2>Budget Alerts</h2>
              <p>Warnings appear when spending nears or crosses your limit.</p>
            </div>
          </div>
          <div className="alert-list">
            {dashboard.alerts.length ? (
              dashboard.alerts.map((alert) => (
                <article key={`${alert.category}-${alert.level}`} className={`alert-item ${alert.level}`}>
                  <strong>{alert.category}</strong>
                  <div className="alert-meta">{alert.message}</div>
                  <div className="alert-meta">
                    Spent {formatCurrency(alert.spent)} of {formatCurrency(alert.limit)}
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">No active alerts. Your tracked categories are under control.</div>
            )}
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Monthly Trend</h2>
              <p>Income and expenses across the current year.</p>
            </div>
          </div>
          <div className="bar-chart">
            <BarChart items={dashboard.monthlyChart} />
          </div>
        </section>

        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Yearly Summary</h2>
              <p>Quick comparison by year.</p>
            </div>
          </div>
          <div className="bar-chart yearly-chart">
            {dashboard.yearlyChart.length ? (
              <BarChart items={dashboard.yearlyChart} />
            ) : (
              <div className="empty-state">Yearly chart will appear after you add transactions.</div>
            )}
          </div>
        </section>

        <section className="panel insights-panel">
          <div className="panel-heading">
            <div>
              <h2>Category-Based AI Insights</h2>
              <p>Auto-generated patterns and recommendations from your data.</p>
            </div>
          </div>
          <div className="insight-list">
            {dashboard.insights.length ? (
              dashboard.insights.map((insight) => (
                <article key={insight.title} className="insight-item">
                  <strong>{insight.title}</strong>
                  <div className="insight-meta">{insight.body}</div>
                </article>
              ))
            ) : (
              <div className="empty-state">Add a few transactions to unlock automated category insights.</div>
            )}
          </div>
        </section>

        <section className="panel table-panel">
          <div className="panel-heading">
            <div>
              <h2>Transactions</h2>
            </div>
            <div className="actions">
              <button type="button" className="ghost-btn" onClick={loadDemoData} disabled={submitting}>
                Load Demo Data
              </button>
              <button
                type="button"
                className="primary-btn"
                onClick={() => exportTransactionsToExcel(dashboard.transactions)}
              >
                Export to Excel
              </button>
            </div>
          </div>
          {loading ? (
            <div className="empty-state">Loading dashboard...</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboard.transactions.length ? (
                    dashboard.transactions.map((transaction) => (
                      <tr key={transaction._id}>
                        <td>{transaction.date?.slice(0, 10)}</td>
                        <td>{transaction.title}</td>
                        <td>
                          <span className={`type-pill ${transaction.type}`}>{transaction.type}</span>
                        </td>
                        <td>{transaction.category}</td>
                        <td>{formatCurrency(transaction.amount)}</td>
                        <td>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => handleDelete(transaction._id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="empty-state">
                        No transactions yet. Add one above or load the demo set.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function BarChart({ items }) {
  const maxValue = Math.max(1, ...items.flatMap((item) => [item.income, item.expense]));

  return items.map((item) => {
    const incomeHeight = Math.max((item.income / maxValue) * 180, item.income ? 8 : 2);
    const expenseHeight = Math.max((item.expense / maxValue) * 180, item.expense ? 8 : 2);

    return (
      <article key={item.label} className="chart-group">
        <div className="chart-value">{formatCompact((item.income || 0) + (item.expense || 0))}</div>
        <div className="bars">
          <div className="bar income" style={{ height: `${incomeHeight}px` }} title={`Income: ${formatCurrency(item.income)}`} />
          <div className="bar expense" style={{ height: `${expenseHeight}px` }} title={`Expense: ${formatCurrency(item.expense)}`} />
        </div>
        <div className="bar-label">{item.label}</div>
      </article>
    );
  });
}
