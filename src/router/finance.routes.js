import express from "express";

import * as controller
    from "../controllers/finance.controller.js";

import {
    requireAuth,
} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(requireAuth);

// ================================
// TRANSACTIONS
// ================================

router.post(
    "/transactions",
    controller.createTransaction
);

router.get(
    "/transactions",
    controller.getTransactions
);

router.get(
    "/transactions/:id",
    controller.getTransactionById
);

router.patch(
    "/transactions/:id",
    controller.updateTransaction
);

router.delete(
    "/transactions/:id",
    controller.deleteTransaction
);

// ================================
// INVESTMENTS
// ================================

router.post(
    "/investments",
    controller.createInvestment
);

router.get(
    "/investments",
    controller.getInvestments
);

router.get(
    "/investments/:id",
    controller.getInvestmentById
);

router.patch(
    "/investments/:id",
    controller.updateInvestment
);

router.delete(
    "/investments/:id",
    controller.deleteInvestment
);

router.post(
    "/investments/:id/transactions",
    controller.recordInvestmentTransaction
);

router.get(
    "/investments/:id/transactions",
    controller.getInvestmentHistory
);

// ================================
// ANALYTICS
// ================================

router.get(
    "/analytics/summary",
    controller.getFinancialSummary
);

router.get(
    "/analytics/categories",
    controller.getCategoryExpenses
);

router.get(
    "/analytics/investments",
    controller.getInvestmentSummary
);

// ================================
// BUDGETS
// ================================

router.post(
    "/budgets",
    controller.setBudget
);

router.get(
    "/budgets",
    controller.getBudgets
);

router.delete(
    "/budgets/:id",
    controller.deleteBudget
);

// ================================
// SAVINGS GOALS
// ================================

router.post(
    "/savings-goals",
    controller.createSavingsGoal
);

router.get(
    "/savings-goals",
    controller.getSavingsGoals
);

router.patch(
    "/savings-goals/:id",
    controller.updateSavingsGoal
);

router.delete(
    "/savings-goals/:id",
    controller.deleteSavingsGoal
);

router.post(
    "/savings-goals/:id/contributions",
    controller.addGoalContribution
);

export default router;
