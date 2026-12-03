import mongoose from "mongoose";

import {
    EXPENSE_CATEGORIES,
} from "../constants/finance.constants.js";

const budgetSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        category: {
            type: String,
            enum: ["all", ...EXPENSE_CATEGORIES],
            default: "all",
            required: true,
        },

        limitInPaise: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isSafeInteger,
        },

        month: {
            type: Number,
            required: true,
            min: 1,
            max: 12,
            validate: Number.isInteger,
        },

        year: {
            type: Number,
            required: true,
            min: 1900,
            validate: Number.isInteger,
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
        collection: "budgets",
    }
);

budgetSchema.index(
    {
        userId: 1,
        category: 1,
        month: 1,
        year: 1,
    },
    {
        unique: true,
    }
);

export default mongoose.model(
    "Budget",
    budgetSchema
);