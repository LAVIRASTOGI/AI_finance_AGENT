import { INVESTMENT_FREQUENCIES, INVESTMENT_MODES, INVESTMENT_TYPES, PAYMENT_METHODS } from "../constants/finance.constants.js";
import { defineTool } from "./toolHelper.js";

// 2. Create a new investment account

export const createInvestmentTool = defineTool(
    "create_investment",

    `Create a new investment or savings account for the user,
    such as a mutual fund SIP, PPF, FD, RD or stocks.

    Use this tool when the user explicitly wants to create
    a new investment account or plan.

    This only creates an investment account in the database.
    It does not transfer money, purchase investments or
    record an investment contribution.

    If the investment name is missing, ask the user for it.`,

    {
        name: {
            type: "string",
            description: "Name of the investment account",
            minLength: 1,
        },

        type: {
            type: "string",
            enum: INVESTMENT_TYPES,
        },

        provider: {
            type: "string",
            description: "Bank, broker or investment provider",
        },

        investmentMode: {
            type: "string",
            enum: INVESTMENT_MODES,
        },

        recurringAmount: {
            type: "number",
            minimum: 0,
            description: "Recurring investment amount in rupees",
        },

        frequency: {
            type: "string",
            enum: INVESTMENT_FREQUENCIES,
        },

        startDate: {
            type: "string",
            description: "ISO 8601 investment start date",
        },

        maturityDate: {
            type: "string",
            description: "ISO 8601 investment maturity date",
        },

        notes: {
            type: "string",
            maxLength: 500,
        },
    },

    ["name", "type"]
);

export const getInvestmentsTool = defineTool(
    "get_investments",
     `Retrieve the user's investment and savings accounts,
    including PPF, mutual funds, FD, stocks and their
    total recorded contributions and withdrawals.
    Use this to find an investment ID before recording
    a contribution.`,
    {
        type:{
            type: "string",
            enum: [
                ...INVESTMENT_TYPES,
            ],
        }
    }
)

export const addInvestmentContributionTool = defineTool(
    "add_investment_contribution",

    `Record an investment contribution already made by
    the user. This does not transfer or invest real money.
    Use an investment ID returned by get_investments.
    Never invent an investment ID.`,

    {
        investmentId: {
            type: "string",
            pattern: "^[a-fA-F0-9]{24}$",
            description: "Existing investment ObjectId",
        },

        amount: {
            type: "number",
            exclusiveMinimum: 0,
            description: "Contribution amount in rupees",
        },

        description: {
            type: "string",
            maxLength: 500,
        },

        date: {
            type: "string",
            description: "ISO 8601 transaction date",
        },

        paymentMethod: {
            type: "string",
            enum: PAYMENT_METHODS,
        },
    },

    ["investmentId", "amount"]
);

export const investmentTools = [
    createInvestmentTool,
    getInvestmentsTool,
    addInvestmentContributionTool,
];