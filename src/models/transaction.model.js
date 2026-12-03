import mongoose from "mongoose";

import {
    TRANSACTION_TYPES,
    INCOME_CATEGORIES,
    EXPENSE_CATEGORIES,
    PAYMENT_METHODS,
    RECORD_SOURCES,
} from "../constants/finance.constants.js";

const transactionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        type: {
            type: String,
            enum: TRANSACTION_TYPES,
            required: true,
        },

        amountInPaise: {
            type: Number,
            required: true,
            min: 1,
            validate: Number.isSafeInteger,
        },

        category: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,

            validate: {
                validator: function (value) {
                    if (this.type === "income") {
                        return INCOME_CATEGORIES.includes(value);
                    }

                    if (this.type === "expense") {
                        return EXPENSE_CATEGORIES.includes(value);
                    }

                    return false;
                },

                message: "Invalid transaction category",
            },
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },

        date: {
            type: Date,
            default: Date.now,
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
        collection: "transactions",
    }
);

transactionSchema.index({
    userId: 1,
    type: 1,
    date: -1,
});

transactionSchema.index({
    userId: 1,
    date: -1,
});

export default mongoose.model(
    "Transaction",
    transactionSchema
);