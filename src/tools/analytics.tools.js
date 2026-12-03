import {
    defineTool,
    monthYearProperties,
} from "./toolHelper.js";

export const getFinancialSummaryTool = defineTool(
    "get_financial_summary",

    `Retrieve monthly total income, total expenses,
    net savings, investment contributions,
    withdrawals, unallocated savings and savings rate.
    Use this tool for financial overview and savings questions.`,

    monthYearProperties,

    ["month", "year"]
);

export const getCategoryExpensesTool = defineTool(
    "get_category_expenses",

    `Retrieve monthly expenses grouped by category.
    Use for spending breakdowns, highest expense
    categories and category comparisons.`,

    monthYearProperties,

    ["month", "year"]
);

export const getInvestmentSummaryTool = defineTool(
    "get_investment_summary",

    `Retrieve monthly investment contributions and
    withdrawals grouped by investment type.
    Use for monthly PPF, mutual fund, FD and other
    investment allocation questions.`,

    monthYearProperties,

    ["month", "year"]
);

export const analyticsTools = [
    getFinancialSummaryTool,
    getCategoryExpensesTool,
    getInvestmentSummaryTool,
];