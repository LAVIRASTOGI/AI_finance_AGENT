import * as transactionService
    from "../services/transaction.service.js";

import * as investmentService
    from "../services/investment.service.js";

import * as analyticsService
    from "../services/analytics.service.js";

import * as budgetService
    from "../services/budget.service.js";

import * as savingsGoalService
    from "../services/savingsGoal.service.js";

import { asyncHandler } from "../util/asyncHandler.js";
import ApiError from "../util/apiError.js";

// Common response function

const sendResponse = (res, data, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        data,
    });
};

const getBody = (req) => {
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        throw new ApiError(400, "Valid JSON body required");
    }

    return req.body;
};

// ================================
// TRANSACTIONS
// ================================

export const createTransaction = asyncHandler(
    async (req, res) => {
        const data = await transactionService.createTransaction(
            req.user._id,
            getBody(req)
        );

        return sendResponse(res, data, 201);
    }
);

export const getTransactions = asyncHandler(
    async (req, res) => {
        const data = await transactionService.getTransactions(
            req.user._id,
            req.query
        );

        return sendResponse(res, data);
    }
);

export const getTransactionById = asyncHandler(
    async (req, res) => {
        const data =
            await transactionService.getTransactionById(
                req.user._id,
                req.params.id
            );

        return sendResponse(res, data);
    }
);

export const updateTransaction = asyncHandler(
    async (req, res) => {
        const data =
            await transactionService.updateTransaction(
                req.user._id,
                req.params.id,
                getBody(req)
            );

        return sendResponse(res, data);
    }
);

export const deleteTransaction = asyncHandler(
    async (req, res) => {
        const data =
            await transactionService.deleteTransaction(
                req.user._id,
                req.params.id
            );

        return sendResponse(res, data);
    }
);

// ================================
// INVESTMENTS
// ================================

export const createInvestment = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.createInvestment(
                req.user._id,
                getBody(req)
            );

        return sendResponse(res, data, 201);
    }
);

export const getInvestments = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.getInvestments(
                req.user._id,
                req.query
            );

        return sendResponse(res, data);
    }
);

export const getInvestmentById = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.getInvestmentById(
                req.user._id,
                req.params.id
            );

        return sendResponse(res, data);
    }
);

export const updateInvestment = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.updateInvestment(
                req.user._id,
                req.params.id,
                getBody(req)
            );

        return sendResponse(res, data);
    }
);

export const deleteInvestment = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.deleteInvestment(
                req.user._id,
                req.params.id
            );

        return sendResponse(res, data);
    }
);

export const recordInvestmentTransaction = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.recordInvestmentTransaction(
                req.user._id,
                req.params.id,
                getBody(req)
            );

        return sendResponse(res, data, 201);
    }
);

export const getInvestmentHistory = asyncHandler(
    async (req, res) => {
        const data =
            await investmentService.getInvestmentHistory(
                req.user._id,
                req.params.id,
                req.query
            );

        return sendResponse(res, data);
    }
);

// ================================
// ANALYTICS
// ================================

export const getFinancialSummary = asyncHandler(
    async (req, res) => {
        const data =
            await analyticsService.getFinancialSummary(
                req.user._id,
                req.query
            );

        return sendResponse(res, data);
    }
);

export const getCategoryExpenses = asyncHandler(
    async (req, res) => {
        const data =
            await analyticsService.getCategoryExpenses(
                req.user._id,
                req.query
            );

        return sendResponse(res, data);
    }
);

export const getInvestmentSummary = asyncHandler(
    async (req, res) => {
        const data =
            await analyticsService.getInvestmentSummary(
                req.user._id,
                req.query
            );

        return sendResponse(res, data);
    }
);

// ================================
// BUDGETS
// ================================

export const setBudget = asyncHandler(
    async (req, res) => {
        const data = await budgetService.setBudget(
            req.user._id,
            getBody(req)
        );

        return sendResponse(res, data);
    }
);

export const getBudgets = asyncHandler(
    async (req, res) => {
        const data = await budgetService.getBudgets(
            req.user._id,
            req.query
        );

        return sendResponse(res, data);
    }
);

export const deleteBudget = asyncHandler(
    async (req, res) => {
        const data = await budgetService.deleteBudget(
            req.user._id,
            req.params.id
        );

        return sendResponse(res, data);
    }
);

// ================================
// SAVINGS GOALS
// ================================

export const createSavingsGoal = asyncHandler(
    async (req, res) => {
        const data =
            await savingsGoalService.createSavingsGoal(
                req.user._id,
                getBody(req)
            );

        return sendResponse(res, data, 201);
    }
);

export const getSavingsGoals = asyncHandler(
    async (req, res) => {
        const data =
            await savingsGoalService.getSavingsGoals(
                req.user._id
            );

        return sendResponse(res, data);
    }
);

export const updateSavingsGoal = asyncHandler(
    async (req, res) => {
        const data =
            await savingsGoalService.updateSavingsGoal(
                req.user._id,
                req.params.id,
                getBody(req)
            );

        return sendResponse(res, data);
    }
);

export const deleteSavingsGoal = asyncHandler(
    async (req, res) => {
        const data =
            await savingsGoalService.deleteSavingsGoal(
                req.user._id,
                req.params.id
            );

        return sendResponse(res, data);
    }
);

export const addGoalContribution = asyncHandler(
    async (req, res) => {
        const data =
            await savingsGoalService.addGoalContribution(
                req.user._id,
                req.params.id,
                getBody(req)
            );

        return sendResponse(res, data, 201);
    }
);