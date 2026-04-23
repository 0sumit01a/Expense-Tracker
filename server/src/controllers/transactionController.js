import { Transaction } from "../models/Transaction.js";

export async function getTransactions(_req, res) {
  const transactions = await Transaction.find().sort({ date: -1, createdAt: -1 });
  res.json(transactions);
}

export async function createTransaction(req, res) {
  const transaction = await Transaction.create(req.body);
  res.status(201).json(transaction);
}

export async function deleteTransaction(req, res) {
  const deleted = await Transaction.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ message: "Transaction not found" });
  }

  res.status(204).send();
}
