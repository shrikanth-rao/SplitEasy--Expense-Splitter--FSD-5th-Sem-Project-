import express from "express";
import { protect } from "../../middleware/auth.middleware.js";
import {
  addExpense,
  getGroupExpenses,
  getGroupSettlements,
  deleteExpense,
} from "./expense.controller.js";

const router = express.Router();

router.use(protect);

router.route("/groups/:id/expenses").post(addExpense).get(getGroupExpenses);
router.get("/groups/:id/settlements", getGroupSettlements);
router.delete("/expenses/:expenseId", deleteExpense);

export default router;