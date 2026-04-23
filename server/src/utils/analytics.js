export function calculateSummary(transactions) {
  return transactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        summary.income += transaction.amount;
      } else {
        summary.expense += transaction.amount;
      }

      summary.net = summary.income - summary.expense;
      return summary;
    },
    { income: 0, expense: 0, net: 0 }
  );
}

export function buildMonthlyChart(transactions, year = new Date().getFullYear()) {
  const months = Array.from({ length: 12 }, (_, index) => ({
    label: new Date(year, index, 1).toLocaleString("en-IN", { month: "short" }),
    income: 0,
    expense: 0
  }));

  transactions.forEach((transaction) => {
    const transactionDate = new Date(transaction.date);
    if (transactionDate.getFullYear() !== year) return;
    months[transactionDate.getMonth()][transaction.type] += transaction.amount;
  });

  return months;
}

export function buildYearlyChart(transactions) {
  const map = new Map();

  transactions.forEach((transaction) => {
    const year = new Date(transaction.date).getFullYear();
    if (!map.has(year)) {
      map.set(year, { label: String(year), income: 0, expense: 0 });
    }

    map.get(year)[transaction.type] += transaction.amount;
  });

  return Array.from(map.values()).sort((left, right) => left.label.localeCompare(right.label));
}

export function buildBudgetAlerts(transactions, budgets) {
  const now = new Date();
  const currentMonthExpenses = transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);
    return (
      transaction.type === "expense" &&
      transactionDate.getMonth() === now.getMonth() &&
      transactionDate.getFullYear() === now.getFullYear()
    );
  });

  return budgets.flatMap((budget) => {
    const spent = currentMonthExpenses
      .filter((transaction) => transaction.category === budget.category)
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    if (spent >= budget.limit) {
      return [
        {
          level: "over",
          category: budget.category,
          spent,
          limit: budget.limit,
          message: `${budget.category} is over budget by ${Math.round(spent - budget.limit)}.`
        }
      ];
    }

    if (spent >= budget.limit * 0.8) {
      return [
        {
          level: "near",
          category: budget.category,
          spent,
          limit: budget.limit,
          message: `${budget.category} has used ${Math.round((spent / budget.limit) * 100)}% of its budget.`
        }
      ];
    }

    return [];
  });
}

export function buildInsights(transactions, budgets) {
  if (!transactions.length) return [];

  const expenses = transactions.filter((transaction) => transaction.type === "expense");
  const income = transactions.filter((transaction) => transaction.type === "income");
  const categoryTotals = expenses.reduce((accumulator, transaction) => {
    accumulator[transaction.category] = (accumulator[transaction.category] || 0) + transaction.amount;
    return accumulator;
  }, {});

  const sortedCategories = Object.entries(categoryTotals).sort((left, right) => right[1] - left[1]);
  const topCategory = sortedCategories[0];
  const insights = [];

  if (topCategory) {
    const totalExpense = expenses.reduce((sum, transaction) => sum + transaction.amount, 0) || 1;
    insights.push({
      title: `${topCategory[0]} is your biggest expense driver`,
      body: `${Math.round((topCategory[1] / totalExpense) * 100)}% of recorded expenses are in ${topCategory[0]}.`
    });
  }

  const now = new Date();
  const currentMonth = groupExpensesByCategory(expenses, now.getFullYear(), now.getMonth());
  const previousMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonth = groupExpensesByCategory(
    expenses,
    previousMonthDate.getFullYear(),
    previousMonthDate.getMonth()
  );

  Object.entries(currentMonth).forEach(([category, amount]) => {
    const previous = previousMonth[category] || 0;
    if (previous > 0 && amount > previous * 1.2) {
      insights.push({
        title: `${category} spending is rising`,
        body: `${category} increased by ${Math.round(((amount - previous) / previous) * 100)}% compared with last month.`
      });
    }
  });

  budgets.forEach((budget) => {
    const spent = currentMonth[budget.category] || 0;
    if (spent > 0 && spent <= budget.limit * 0.6) {
      insights.push({
        title: `${budget.category} budget is in a safe zone`,
        body: `Only ${Math.round((spent / budget.limit) * 100)}% of the monthly ${budget.category} budget is used.`
      });
    }
  });

  if (income.length && expenses.length) {
    const totalIncome = income.reduce((sum, transaction) => sum + transaction.amount, 0);
    const totalExpense = expenses.reduce((sum, transaction) => sum + transaction.amount, 0);
    const savingsRate = Math.round(((totalIncome - totalExpense) / totalIncome) * 100);

    insights.push({
      title: "Savings trend snapshot",
      body:
        savingsRate >= 0
          ? `Your current savings rate is about ${savingsRate}% based on recorded activity.`
          : `Expenses are ahead of income by about ${Math.abs(savingsRate)}% of recorded income.`
    });
  }

  return insights.slice(0, 5);
}

function groupExpensesByCategory(expenses, year, month) {
  return expenses.reduce((accumulator, transaction) => {
    const transactionDate = new Date(transaction.date);
    if (transactionDate.getFullYear() === year && transactionDate.getMonth() === month) {
      accumulator[transaction.category] = (accumulator[transaction.category] || 0) + transaction.amount;
    }
    return accumulator;
  }, {});
}
