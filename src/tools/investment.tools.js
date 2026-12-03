import { INVESTMENT_FREQUENCIES, INVESTMENT_MODES, INVESTMENT_TYPES, PAYMENT_METHODS } from "../constants/finance.constants.js";
import { defineTool } from "./toolHelper.js";

// 2. Create a new investment account

export const createInvestmentTool = defineTool(
    "create_investment",

    `Create a new investment or savings account for the user,
    such as a mutual fund SIP, PPF, FD, RD, stocks, or a
    savings_account used to back a savings goal.

    Use this tool when the user wants a new investment
    account/plan, or when a new savings goal needs a linked
    account and none was specified.

    For monthly/weekly recurring plans, set recurringAmount
    and frequency (e.g. 3000 + monthly). That only stores
    the plan — it does not record a payment.

    This only creates an investment account in the database.
    It does not transfer money or record a contribution.
    Call add_investment_contribution separately for any
    actual payment / this month's contribution.

    Name is optional. If the user does not give a name,
    omit it — the system defaults to the type label (e.g. "PPF").
    For savings goals, prefer naming the account after the
    goal (e.g. "Travel"). Duplicate names are allowed.
    Do not ask for a name.`,

    {
        name: {
            type: "string",
            description: "Optional account name. Omit to use the type label (e.g. PPF).",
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

    ["type"]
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
    the user (including this month's / initial payment
    toward a savings goal). This does not transfer or
    invest real money.
    Use an investment ID returned by create_investment
    or get_investments. Never invent an investment ID.`,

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