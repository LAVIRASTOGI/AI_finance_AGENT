import * as analyticsService
    from "../services/analytics.service.js";

import * as transactionService
    from "../services/transaction.service.js";

import * as investmentService
    from "../services/investment.service.js";

import * as budgetService
    from "../services/budget.service.js";

import * as savingsGoalService
    from "../services/savingsGoal.service.js";

import { analyticsTools } from "./analytics.tools.js";
import { transactionTools } from "./transaction.tools.js";
import { investmentTools } from "./investment.tools.js";
import { budgetTools } from "./budget.tools.js";
import { savingsGoalTools } from "./savingsGoal.tools.js";

import { toRupees } from "../util/money.js";

const formatTransaction = (record) => ({
    id: record._id.toString(),
    type: record.type,
    category: record.category,
    description: record.description,
    amount: toRupees(record.amountInPaise),
    currency: record.currency,
    date: record.date,
    paymentMethod: record.paymentMethod,
});

const formatInvestment = (investment) => ({
    id: investment._id.toString(),
    name: investment.name,
    type: investment.type,
    provider: investment.provider,
    investmentMode: investment.investmentMode,
    frequency: investment.frequency,
    recurringAmount: toRupees(investment.recurringAmountInPaise ?? 0),
    currentValue: investment.currentValueInPaise === undefined
        ? undefined
        : toRupees(investment.currentValueInPaise),
    startDate: investment.startDate,
    maturityDate: investment.maturityDate,
    status: investment.status,
    notes: investment.notes,
    currency: investment.currency || "INR",
});

const formatSavingsGoal = (goal) => ({
    id: goal._id.toString(),
    name: goal.name,
    description: goal.description,
    investmentId: goal.investmentId.toString(),
    targetAmount: toRupees(goal.targetAmountInPaise),
    targetDate: goal.targetDate,
    priority: goal.priority,
    status: goal.status,
});

const formatBudget = (budget) => ({
    id: budget._id.toString(),
    category: budget.category,
    month: budget.month,
    year: budget.year,
    limit: budget.limit ?? toRupees(budget.limitInPaise),
    spent: budget.spent,
    remaining: budget.remaining,
    usedPercentage: budget.usedPercentage,
    exceeded: budget.exceeded,
});

export const allTools = [
    ...analyticsTools,
    ...transactionTools,
    ...investmentTools,
    ...budgetTools,
    ...savingsGoalTools,
];

export const toolHandlers = new Map([
    [
        "get_financial_summary",
        (userId, args) =>
            analyticsService.getFinancialSummary(userId, args),
    ],
    [
        "get_category_expenses",
        (userId, args) =>
            analyticsService.getCategoryExpenses(userId, args),
    ],
    [
        "get_investment_summary",
        (userId, args) =>
            analyticsService.getInvestmentSummary(userId, args),
    ],
    [
        "get_transactions",
        async (userId, args) => {
            const records = await transactionService.getTransactions(userId, args);
            return records.map(formatTransaction);
        },
    ],
    [
        "get_investments",
        async (userId, args) => {
            const investments = await investmentService.getInvestments(userId, args);
            return investments.map((investment) => ({
                ...formatInvestment(investment),
                totalContributions: toRupees(investment.contributions ?? 0),
            }));
        },
    ],
    [
        "get_budgets",
        async (userId, args) => {
            const budgets = await budgetService.getBudgets(userId, args);
            return budgets.map(formatBudget);
        },
    ],
    [
        "get_savings_goals",
        async (userId) => {
            const goals = await savingsGoalService.getSavingsGoals(userId);
            return goals.map((goal) => ({
                id: goal._id.toString(),
                name: goal.name,
                description: goal.description,
                investmentId: goal.investmentId.toString(),
                targetAmount: goal.targetAmount,
                savedAmount: goal.savedAmount,
                remainingAmount: goal.remainingAmount,
                progressPercentage: goal.progressPercentage,
                targetReached: goal.targetReached,
                targetDate: goal.targetDate,
                priority: goal.priority,
                status: goal.status,
            }));
        },
    ],
    [
        "add_expense",
        async (userId, args) =>
            formatTransaction(
                await transactionService.createTransaction(
                    userId,
                    { ...args, type: "expense" },
                    "ai"
                )
            ),
    ],
    [
        "add_income",
        async (userId, args) =>
            formatTransaction(
                await transactionService.createTransaction(
                    userId,
                    { ...args, type: "income" },
                    "ai"
                )
            ),
    ],
    [
        "update_transaction",
        async (userId, args) => {
            const { transactionId, ...data } = args;
            return formatTransaction(
                await transactionService.updateTransaction(userId, transactionId, data)
            );
        },
    ],
    [
        "delete_transaction",
        (userId, args) =>
            transactionService.deleteTransaction(userId, args.transactionId),
    ],
    [
        "create_investment",
        async (userId, args) =>
            formatInvestment(
                await investmentService.createInvestment(userId, args)
            ),
    ],
    [
        "update_investment",
        async (userId, args) => {
            const { investmentId, ...data } = args;
            return formatInvestment(
                await investmentService.updateInvestment(userId, investmentId, data)
            );
        },
    ],
    [
        "delete_investment",
        (userId, args) =>
            investmentService.deleteInvestment(userId, args.investmentId),
    ],
    [
        "add_investment_contribution",
        (userId, args) =>
            investmentService.recordInvestmentTransaction(
                userId,
                args.investmentId,
                {
                    amount: args.amount,
                    description: args.description,
                    date: args.date,
                    paymentMethod: args.paymentMethod,
                    type: "contribution",
                },
                "ai"
            ),
    ],
    [
        "set_budget",
        async (userId, args) =>
            formatBudget(await budgetService.setBudget(userId, args)),
    ],
    [
        "delete_budget",
        (userId, args) =>
            budgetService.deleteBudget(userId, args.budgetId),
    ],
    [
        "create_savings_goal",
        async (userId, args) =>
            formatSavingsGoal(
                await savingsGoalService.createSavingsGoal(userId, args)
            ),
    ],
    [
        "update_savings_goal",
        async (userId, args) => {
            const { goalId, ...data } = args;
            return formatSavingsGoal(
                await savingsGoalService.updateSavingsGoal(userId, goalId, data)
            );
        },
    ],
    [
        "delete_savings_goal",
        (userId, args) =>
            savingsGoalService.deleteSavingsGoal(userId, args.goalId),
    ],
]);

export const writeToolNames = new Set([
    "add_expense",
    "add_income",
    "update_transaction",
    "delete_transaction",
    "add_investment_contribution",
    "create_investment",
    "update_investment",
    "delete_investment",
    "set_budget",
    "delete_budget",
    "create_savings_goal",
    "update_savings_goal",
    "delete_savings_goal",
]);
