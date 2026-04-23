import { Router } from "express";
import {
  createTransaction,
  deleteTransaction,
  getTransactions
} from "../controllers/transactionController.js";

const router = Router();

router.get("/", getTransactions);
router.post("/", createTransaction);
router.delete("/:id", deleteTransaction);

export default router;
