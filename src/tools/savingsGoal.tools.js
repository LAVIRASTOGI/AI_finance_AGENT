import { defineTool } from "./toolHelper.js";

export const getSavingsGoalsTool = defineTool(
    "get_savings_goals",

    `Retrieve all savings goals, target amounts,
    accumulated savings, remaining amounts and
    progress percentages. Use for questions about
    personal financial goals.`,

    {}
);


export const createSavingsGoalTool = defineTool(
    "create_savings_goal",

    `Create a new savings goal for the user,
    such as buying a laptop, car, house,
    vacation or building an emergency fund.

    A linked investment account is required.
    A target date is optional. If the user did not
    provide one, omit targetDate and create the goal.

    For an existing account, first call
    get_investments to obtain the correct ID.

    If an investment was just created, use the ID
    returned by create_investment.

    Never invent an investment ID.

    If multiple investments match the request,
    ask the user which one to use.

    Creating a savings goal does not record
    any investment contribution or transfer money.`,

    {
        name: {
            type: "string",
            minLength: 1,
            description: "Name of the savings goal",
        },

        targetAmount: {
            type: "number",
            exclusiveMinimum: 0,
            description: "Target amount in rupees, with up to two decimal places",
        },

        investmentId: {
            type: "string",
            pattern: "^[a-fA-F0-9]{24}$",
            description: "Linked investment account ID",
        },

        targetDate: {
            type: "string",
            description: "Optional ISO 8601 target date. Omit when the user did not provide one.",
        },

        description: {
            type: "string",
            maxLength: 500,
        },
        priority: {
            type: "string",
            enum: ["low", "medium", "high"],
            description: "Priority level of the savings goal",
        },
    },

    ["name", "targetAmount", "investmentId"]
);
export const savingsGoalTools = [
    getSavingsGoalsTool,
    createSavingsGoalTool,
];
