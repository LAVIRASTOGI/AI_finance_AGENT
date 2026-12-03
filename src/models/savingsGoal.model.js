import mongoose from "mongoose";

import {
    GOAL_STATUS,
} from "../constants/finance.constants.js";

const savingsGoalSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
        },

        targetAmountInPaise: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isSafeInteger,
        },

        investmentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Investment",
            required: true,
        },

        targetDate: {
            type: Date,
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high"],
            default: "medium",
        },

        status: {
            type: String,
            enum: GOAL_STATUS,
            default: "active",
        },
    },
    {
        timestamps: true,
        collection: "savingsgoals",
    }
);

savingsGoalSchema.index({
    userId: 1,
    status: 1,
});

savingsGoalSchema.index(
    {
        userId: 1,
        investmentId: 1,
    },
    {
        unique: true,
    }
);

export default mongoose.model(
    "SavingsGoal",
    savingsGoalSchema
);