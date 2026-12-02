import { Expense } from "./expense.model.js";
import { Group } from "../groups/group.model.js";
import { simplifyDebts } from "./settle.service.js";

export const addExpense = async (req, res, next) => {
  try {
    const { description, amount, paidBy, splitBetween } = req.body;
    const groupId = req.params.id;

    const group = await Group.findById(groupId);
    if (!group) {
      res.status(404);
      throw new Error("Group not found");
    }

    if (!description || !amount || amount <= 0) {
      res.status(400);
      throw new Error("Valid description and positive amount are required");
    }

    // Default to logged-in user as payer and all group members as split targets
    const payerId = paidBy || req.user._id;
    const participants = splitBetween?.length ? splitBetween : group.members;

    const expense = await Expense.create({
      groupId,
      description,
      amount: Number(amount),
      paidBy: payerId,
      splitBetween: participants,
    });

    const populated = await expense.populate([
      { path: "paidBy", select: "name email" },
      { path: "splitBetween", select: "name email" },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

export const getGroupExpenses = async (req, res, next) => {
  try {
    const expenses = await Expense.find({ groupId: req.params.id })
      .populate("paidBy", "name email")
      .populate("splitBetween", "name email")
      .sort({ createdAt: -1 });

    res.json(expenses);
  } catch (error) {
    next(error);
  }
};

export const getGroupSettlements = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id).populate("members", "name email");
    if (!group) {
      res.status(404);
      throw new Error("Group not found");
    }

    const expenses = await Expense.find({ groupId: req.params.id });
    const settlements = simplifyDebts(expenses, group.members);

    res.json({
      groupId: group._id,
      groupName: group.name,
      totalTransactions: settlements.length,
      settlements,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findById(req.params.expenseId);
    if (!expense) {
      res.status(404);
      throw new Error("Expense not found");
    }

    await expense.deleteOne();
    res.json({ message: "Expense deleted" });
  } catch (error) {
    next(error);
  }
};