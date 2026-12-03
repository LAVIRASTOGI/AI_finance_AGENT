import {
    defineTool,
    monthYearProperties,
} from "./toolHelper.js";

import {
    EXPENSE_CATEGORIES,
} from "../constants/finance.constants.js";

export const getBudgetsTool = defineTool(
    "get_budgets",

    `Retrieve monthly budget limits, actual spending,
    remaining amounts and exceeded budget status.`,

    monthYearProperties,

    ["month", "year"]
);

export const setBudgetTool = defineTool(
    "set_budget",

    `Create or update a monthly budget.
    Use only when the user requests a budget change.`,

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

export const budgetTools = [
    getBudgetsTool,
    setBudgetTool,
];