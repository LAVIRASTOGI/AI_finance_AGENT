import mongoose from "mongoose";

import SavingsGoal from "../models/savingsGoal.model.js";

import {
    getInvestmentById,
    getInvestmentTotals,
    recordInvestmentTransaction,
} from "./investment.service.js";

import { toPaise, toRupees } from "../util/money.js";
import ApiError from "../util/apiError.js";

// 1. Create a savings goal

export const createSavingsGoal = async (
    userId,
    data
) => {
    if (
        !mongoose.isObjectIdOrHexString(data.investmentId)
    ) {
        throw new ApiError(400, "Investment ID is required");
    }

    const investment = await getInvestmentById(
        userId,
        data.investmentId
    );

    if (investment.status !== "active") {
        throw new ApiError(400, "Investment is not active");
    }

    try {
        return await SavingsGoal.create({
            userId,
            name: data.name,
            description: data.description,
            investmentId: investment._id,
            targetAmountInPaise: toPaise(data.targetAmount),
            targetDate: data.targetDate,
            priority: data.priority,
        });
    } catch (error) {
        if (error.code === 11000 && error.keyPattern?.investmentId === 1) {
            throw new ApiError(409, "This investment already has a savings goal");
        }

        throw error;
    }
};

// 2. Retrieve an owned goal

export const getSavingsGoalById = async (
    userId,
    goalId
) => {
    const goal = await SavingsGoal.findOne({
        _id: goalId,
        userId,
    });

    if (!goal) {
        throw new ApiError(404, "Savings goal not found");
    }

    return goal;
};

// 3. List goals with calculated progress

export const getSavingsGoals = async (userId) => {
    const goals = await SavingsGoal.find({
        userId,
    }).lean();

    return Promise.all(
        goals.map(async (goal) => {
            const totals = await getInvestmentTotals(
                userId,
                goal.investmentId
            );

            const saved = Math.max(
                0,
                totals.netContributions
            );

            const target = goal.targetAmountInPaise;

            return {
                ...goal,
                targetAmount: toRupees(target),
                savedAmount: toRupees(saved),
                remainingAmount: toRupees(
                    Math.max(0, target - saved)
                ),
                progressPercentage: Number(
                    ((saved / target) * 100).toFixed(2)
                ),
                targetReached: saved >= target,
            };
        })
    );
};

// 4. Record a contribution toward a goal

export const addGoalContribution = async (
    userId,
    goalId,
    data,
    source = "manual"
) => {
    const goal = await getSavingsGoalById(
        userId,
        goalId
    );

    if (goal.status !== "active") {
        throw new ApiError(400, "Savings goal is not active");
    }

    return recordInvestmentTransaction(
        userId,
        goal.investmentId,
        {
            type: "contribution",
            amount: data.amount,
            description: data.description ||
                `Contribution to ${goal.name}`,
            date: data.date,
            paymentMethod: data.paymentMethod,
        },
        source
    );
};

// 5. Update a savings goal

export const updateSavingsGoal = async (
    userId,
    goalId,
    data
) => {
    const goal = await getSavingsGoalById(
        userId,
        goalId
    );

    const allowedFields = [
        "name",
        "description",
        "targetDate",
        "priority",
        "status",
    ];

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            goal[field] = data[field];
        }
    }

    if (data.targetAmount !== undefined) {
        goal.targetAmountInPaise = toPaise(
            data.targetAmount
        );
    }

    return goal.save();
};

// 6. Delete a savings goal

export const deleteSavingsGoal = async (userId, goalId) => {
    const goal = await SavingsGoal.findOneAndDelete({
        _id: goalId,
        userId,
    });

    if (!goal) {
        throw new ApiError(404, "Savings goal not found");
    }

    return {
        message: "Savings goal deleted successfully",
        goalId: goal._id.toString(),
    };
};
