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

// All available tool definitions

export const allTools = [
    ...analyticsTools,
    ...transactionTools,
    ...investmentTools,
    ...budgetTools,
    ...savingsGoalTools,
];

// Tool name -> actual function mapping

export const toolHandlers = new Map([

    [
        "get_financial_summary",
        (userId, args) =>
            analyticsService.getFinancialSummary(
                userId,
                args
            ),
    ],

    [
        "get_category_expenses",
        (userId, args) =>
            analyticsService.getCategoryExpenses(
                userId,
                args
            ),
    ],

    [
        "get_investment_summary",
        (userId, args) =>
            analyticsService.getInvestmentSummary(
                userId,
                args
            ),
    ],

    [
        "get_transactions",
        async (userId, args) => {
            const records =
                await transactionService.getTransactions(
                    userId,
                    args
                );

            return records.map((record) => ({
                id: record._id.toString(),
                type: record.type,
                category: record.category,
                description: record.description,
                amount: toRupees(record.amountInPaise),
                currency: record.currency,
                date: record.date,
                paymentMethod: record.paymentMethod,
            }));
        },
    ],

    [
        "get_investments",

        async (userId, args) => {

            const investments =
                await investmentService.getInvestments(
                    userId,
                    args
                );

            return investments.map((investment) => ({
                id: investment._id.toString(),

                name: investment.name,

                type: investment.type,

                provider: investment.provider,

                status: investment.status,

                recurringAmount: toRupees(
                    investment.recurringAmountInPaise ?? 0
                ),

                totalContributions: toRupees(
                    investment.contributions ?? 0
                ),

                currency: "INR",
            }));
        },
    ],

    [
        "get_budgets",
        (userId, args) =>
            budgetService.getBudgets(
                userId,
                args
            ),
    ],

    [
        "get_savings_goals",
        (userId) =>
            savingsGoalService.getSavingsGoals(userId),
    ],
    [
        "create_savings_goal",
        async (userId, args) => {
            const savingsGoal = await savingsGoalService.createSavingsGoal(userId, args);
            return {
                id: savingsGoal._id.toString(),
                name: savingsGoal.name,
                description: savingsGoal.description,
                investmentId: savingsGoal.investmentId.toString(),
                targetAmount: toRupees(savingsGoal.targetAmountInPaise),
                targetDate: savingsGoal.targetDate,
                priority: savingsGoal.priority,
            };
        },
    ],

    [
        "add_expense",
        (userId, args) =>
            transactionService.createTransaction(
                userId,
                {
                    ...args,
                    type: "expense",
                },
                "ai"
            ),
    ],

    [
        "add_income",
        (userId, args) =>
            transactionService.createTransaction(
                userId,
                {
                    ...args,
                    type: "income",
                },
                "ai"
            ),
    ],
    [
        "create_investment",

        async (userId, args) => {
            const investment =
                await investmentService.createInvestment(
                    userId,
                    args
                );

            return {
                id: investment._id.toString(),
                name: investment.name,
                type: investment.type,
                provider: investment.provider,
                investmentMode: investment.investmentMode,
                frequency: investment.frequency,
                recurringAmount: toRupees(
                    investment.recurringAmountInPaise
                ),
                startDate: investment.startDate,
                maturityDate: investment.maturityDate,
                status: investment.status,
                currency: investment.currency,
            };
        },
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
        (userId, args) =>
            budgetService.setBudget(userId, args),
    ],
]);

// Initially, only enable read-only tools

export const writeToolNames = new Set([
    "add_expense",
    "add_income",
    "add_investment_contribution",
    "set_budget",
    "create_investment",
    "create_savings_goal",
]);

// export const readOnlyTools = allTools.filter(
//     (tool) => !writeToolNames.has(tool.function.name)
// );
