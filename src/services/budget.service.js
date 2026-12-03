import mongoose from "mongoose";

import Budget from "../models/budget.model.js";
import Transaction from "../models/transaction.model.js";

import {
    EXPENSE_CATEGORIES,
} from "../constants/finance.constants.js";

import { toPaise, toRupees } from "../util/money.js";
import { getMonthRange } from "../util/date.js";
import ApiError from "../util/apiError.js";

// 1. Create or replace a monthly budget limit

export const setBudget = async (userId, data) => {
    const { month, year } = getMonthRange(
        data.month,
        data.year
    );

    const category = data.category ?? "all";

    if (
        !["all", ...EXPENSE_CATEGORIES].includes(category)
    ) {
        throw new ApiError(400, "Invalid budget category");
    }

    return Budget.findOneAndUpdate(
        {
            userId,
            category,
            month,
            year,
        },
        {
            $set: {
                limitInPaise: toPaise(data.limit),
            },
        },
        {
            upsert: true,
            new: true,
            runValidators: true,
            setDefaultsOnInsert: true,
        }
    );
};

// 2. Get budgets with actual spending

export const getBudgets = async (
    userId,
    filters = {}
) => {
    const { month, year, start, end } = getMonthRange(
        filters.month,
        filters.year
    );

    const budgets = await Budget.find({
        userId,
        month,
        year,
    }).lean();

    const spending = await Transaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(
                    String(userId)
                ),
                type: "expense",
                date: {
                    $gte: start,
                    $lt: end,
                },
            },
        },
        {
            $group: {
                _id: "$category",
                total: { $sum: "$amountInPaise" },
            },
        },
    ]);

    const totalExpenses = spending.reduce(
        (total, item) => total + item.total,
        0
    );

    return budgets.map((budget) => {
        const spent =
            budget.category === "all"
                ? totalExpenses
                : spending.find(
                    (s) => s._id === budget.category
                )?.total ?? 0;

        const remaining = budget.limitInPaise - spent;

        return {
            ...budget,
            limit: toRupees(budget.limitInPaise),
            spent: toRupees(spent),
            remaining: toRupees(remaining),

            usedPercentage: Number(
                (
                    (spent / budget.limitInPaise) * 100
                ).toFixed(2)
            ),

            exceeded: remaining < 0,
        };
    });
};

// 3. Delete a budget

export const deleteBudget = async (
    userId,
    budgetId
) => {
    const budget = await Budget.findOneAndDelete({
        _id: budgetId,
        userId,
    });

    if (!budget) {
        throw new ApiError(404, "Budget not found");
    }

    return {
        message: "Budget deleted successfully",
    };
};