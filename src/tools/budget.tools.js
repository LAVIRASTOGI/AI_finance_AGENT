import {
    defineTool,
    monthYearProperties,
    objectIdProperty,
} from "./toolHelper.js";

import {
    EXPENSE_CATEGORIES,
} from "../constants/finance.constants.js";

export const getBudgetsTool = defineTool(
    "get_budgets",

    `Retrieve monthly budget limits, actual spending,
    remaining amounts and exceeded budget status.
    Use this to find a budget ID before deleting.`,

    monthYearProperties,

    ["month", "year"]
);

export const setBudgetTool = defineTool(
    "set_budget",

    `Create or update a monthly budget.
    Use only when the user requests a budget change.
    Matching category + month + year replaces the limit.`,

    {
        ...monthYearProperties,

        category: {
            type: "string",
            enum: ["all", ...EXPENSE_CATEGORIES],
            description:
                "Use all for an overall monthly budget",
        },

        limit: {
            type: "number",
            exclusiveMinimum: 0,
            description: "Budget limit in Indian Rupees",
        },
    },

    ["month", "year", "category", "limit"]
);

export const deleteBudgetTool = defineTool(
    "delete_budget",

    `Permanently delete a monthly budget.
    First call get_budgets to obtain the correct ID.
    Never invent a budget ID.
    Use only when the user explicitly asks to delete.`,

    {
        budgetId: objectIdProperty("Existing budget ObjectId"),
    },

    ["budgetId"]
);

export const budgetTools = [
    getBudgetsTool,
    setBudgetTool,
    deleteBudgetTool,
];
