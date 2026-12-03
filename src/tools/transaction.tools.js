import {
    defineTool,
    monthYearProperties,
} from "./toolHelper.js";

import {
    EXPENSE_CATEGORIES,
    INCOME_CATEGORIES,
    PAYMENT_METHODS,
} from "../constants/finance.constants.js";

const commonProperties = {
    amount: {
        type: "number",
        exclusiveMinimum: 0,
        description: "Amount in Indian Rupees, not paise",
    },

    description: {
        type: "string",
        minLength: 1,
        maxLength: 500,
        description: "Description of the transaction",
    },

    date: {
        type: "string",
        description:
            "ISO 8601 date or timestamp. Omit for the current date.",
    },

    paymentMethod: {
        type: "string",
        enum: PAYMENT_METHODS,
    },
};

export const getTransactionsTool = defineTool(
    "get_transactions",

    `Retrieve individual income and expense records.
    Use optional type, category, month and year filters.
    Returns at most 100 recent matching records.
    Use financial summary tools for complete totals.`,

    {
        ...monthYearProperties,

        type: {
            type: "string",
            enum: ["income", "expense"],
        },

        category: {
            type: "string",
            enum: [
                ...new Set([
                    ...INCOME_CATEGORIES,
                    ...EXPENSE_CATEGORIES,
                ]),
            ],
        },
    }
);

export const addExpenseTool = defineTool(
    "add_expense",

    `Record an actual expense already made by the user.
    Do not use for hypothetical purchases or future plans.`,

    {
        ...commonProperties,

        category: {
            type: "string",
            enum: EXPENSE_CATEGORIES,
        },
    },

    ["amount", "category", "description"]
);

export const addIncomeTool = defineTool(
    "add_income",

    `Record actual income received by the user.
    Do not use for hypothetical or expected future income.`,

    {
        ...commonProperties,

        category: {
            type: "string",
            enum: INCOME_CATEGORIES,
        },
    },

    ["amount", "category", "description"]
);

export const transactionTools = [
    getTransactionsTool,
    addExpenseTool,
    addIncomeTool,
];