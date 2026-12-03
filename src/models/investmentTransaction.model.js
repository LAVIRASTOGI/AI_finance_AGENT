import mongoose from "mongoose";

import {
    INVESTMENT_TRANSACTION_TYPES,
    RECORD_SOURCES,
    PAYMENT_METHODS,
} from "../constants/finance.constants.js";

const investmentTransactionSchema =
    new mongoose.Schema(
        {
            userId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },

            investmentId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Investment",
                required: true,
            },

            type: {
                type: String,
                enum: INVESTMENT_TRANSACTION_TYPES,
                required: true,
            },

            amountInPaise: {
                type: Number,
                required: true,
                min: 1,
                validate: Number.isSafeInteger,
            },

            date: {
                type: Date,
                default: Date.now,
            },

            description: {
                type: String,
                trim: true,
                maxlength: 500,
            },

            paymentMethod: {
                type: String,
                enum: PAYMENT_METHODS,
                default: "other",
            },

            source: {
                type: String,
                enum: RECORD_SOURCES,
                default: "manual",
            },

            currency: {
                type: String,
                enum: ["INR"],
                default: "INR",
            },
        },
        {
            timestamps: true,
            collection: "investmenttransactions",
        }
    );

investmentTransactionSchema.index({
    userId: 1,
    investmentId: 1,
    date: -1,
});

investmentTransactionSchema.index({
    userId: 1,
    date: -1,
});

export default mongoose.model(
    "InvestmentTransaction",
    investmentTransactionSchema
);