import { Budget } from "../models/Budget.js";
import { Transaction } from "../models/Transaction.js";
import {
  buildBudgetAlerts,
  buildInsights,
  buildMonthlyChart,
  buildYearlyChart,
  calculateSummary
} from "../utils/analytics.js";

export async function getDashboardData(_req, res) {
  const [transactions, budgets] = await Promise.all([
    Transaction.find().sort({ date: -1, createdAt: -1 }).lean(),
    Budget.find().sort({ category: 1 }).lean()
  ]);

  res.json({
    transactions,
    budgets,
    summary: calculateSummary(transactions),
    monthlyChart: buildMonthlyChart(transactions),
    yearlyChart: buildYearlyChart(transactions),
    alerts: buildBudgetAlerts(transactions, budgets),
    insights: buildInsights(transactions, budgets)
  });
}
