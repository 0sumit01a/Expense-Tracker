import { Router } from "express";
import { getBudgets, upsertBudget } from "../controllers/budgetController.js";

const router = Router();

router.get("/", getBudgets);
router.post("/", upsertBudget);

export default router;
