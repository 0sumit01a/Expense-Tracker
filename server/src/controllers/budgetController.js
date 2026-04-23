import { Budget } from "../models/Budget.js";

export async function getBudgets(_req, res) {
  const budgets = await Budget.find().sort({ category: 1 });
  res.json(budgets);
}

export async function upsertBudget(req, res) {
  const { category, limit } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { category },
    { category, limit },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(201).json(budget);
}
