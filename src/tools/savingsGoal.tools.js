import { GOAL_STATUS } from "../constants/finance.constants.js";
import { defineTool, objectIdProperty } from "./toolHelper.js";

export const getSavingsGoalsTool = defineTool(
    "get_savings_goals",

    `Retrieve all savings goals, target amounts,
    accumulated savings, remaining amounts and
    progress percentages. Use for questions about
    personal financial goals, and to find a goal ID
    before update or delete.`,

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

    If the user did not specify an existing account,
    first call create_investment (type savings_account,
    name matching the goal) and use that returned ID.
    Do not ask which account to link when creating a
    brand-new goal.

    For an existing account, first call
    get_investments to obtain the correct ID.

    If an investment was just created, use the ID
    returned by create_investment.

    Never invent an investment ID.

    Creating a savings goal does not record
    any investment contribution or transfer money.
    Record contributions separately with
    add_investment_contribution.`,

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

        investmentId: objectIdProperty("Linked investment account ID"),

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

export const updateSavingsGoalTool = defineTool(
    "update_savings_goal",

    `Update an existing savings goal.
    First call get_savings_goals to obtain the correct ID.
    Never invent a goal ID.
    Only include fields that should change.
    Use this to change name, target amount, target date,
    priority, description, or status.`,

    {
        goalId: objectIdProperty("Existing savings goal ObjectId"),

        name: {
            type: "string",
            minLength: 1,
        },

        targetAmount: {
            type: "number",
            exclusiveMinimum: 0,
            description: "Target amount in rupees",
        },

        targetDate: {
            type: "string",
            description: "ISO 8601 target date",
        },

        description: {
            type: "string",
            maxLength: 500,
        },

        priority: {
            type: "string",
            enum: ["low", "medium", "high"],
        },

        status: {
            type: "string",
            enum: GOAL_STATUS,
        },
    },

    ["goalId"]
);

export const deleteSavingsGoalTool = defineTool(
    "delete_savings_goal",

    `Permanently delete a savings goal.
    Does not delete the linked investment account or
    its contribution history.
    First call get_savings_goals to obtain the correct ID.
    Never invent a goal ID.
    Use only when the user explicitly asks to delete.`,

    {
        goalId: objectIdProperty("Existing savings goal ObjectId"),
    },

    ["goalId"]
);

export const savingsGoalTools = [
    getSavingsGoalsTool,
    createSavingsGoalTool,
    updateSavingsGoalTool,
    deleteSavingsGoalTool,
];
