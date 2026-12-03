
import mongoose from "mongoose";

import {
    INVESTMENT_TYPES,
    INVESTMENT_MODES,
    INVESTMENT_FREQUENCIES,
    INVESTMENT_STATUS,
} from "../constants/finance.constants.js";

const investmentSchema = new mongoose.Schema(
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

        type: {
            type: String,
            enum: INVESTMENT_TYPES,
            required: true,
        },

        provider: {
            type: String,
            trim: true,
        },

        investmentMode: {
            type: String,
            enum: INVESTMENT_MODES,
            default: "manual",
        },

        recurringAmountInPaise: {
            type: Number,
            default: 0,
            min: 0,
            validate: Number.isSafeInteger,
        },

        frequency: {
            type: String,
            enum: INVESTMENT_FREQUENCIES,
            default: "none",
        },

        startDate: {
            type: Date,
            default: Date.now,
        },

        maturityDate: {
            type: Date,
        },
        
        currentValueInPaise: {
            type: Number,
            min: 0,
            validate: Number.isSafeInteger,
        },

        valuationDate: {
            type: Date,
        },

        status: {
            type: String,
            enum: INVESTMENT_STATUS,
            default: "active",
        },

        currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 500,
        },
    },
    {
        timestamps: true,
        collection: "investments",
    }
);

investmentSchema.index({
    userId: 1,
    type: 1,
});

investmentSchema.index({
    userId: 1,
    status: 1,
});

export default mongoose.model(
    "Investment",
    investmentSchema
);