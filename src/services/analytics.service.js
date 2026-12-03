import mongoose from "mongoose";

import Transaction from "../models/transaction.model.js";
import InvestmentTransaction from "../models/investmentTransaction.model.js";

import { getMonthRange } from "../util/date.js";
import { toRupees } from "../util/money.js";

// Calculate monthly income, expenses and savings

export const getFinancialSummary = async (
    userId,
    filters = {}
) => {
    const { month, year, start, end } = getMonthRange(
        filters.month,
        filters.year
    );

    const match = {
        userId: new mongoose.Types.ObjectId(String(userId)),
        date: {
            $gte: start,
            $lt: end,
        },
    };

    const [transactions, investments] = await Promise.all([
        Transaction.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amountInPaise" },
                },
            },
        ]),

        InvestmentTransaction.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$type",
                    total: { $sum: "$amountInPaise" },
                },
            },
        ]),
    ]);

    const income =
        transactions.find((t) => t._id === "income")
            ?.total ?? 0;

    const expenses =
        transactions.find((t) => t._id === "expense")
            ?.total ?? 0;

    const contributions =
        investments.find((t) => t._id === "contribution")
            ?.total ?? 0;

    const withdrawals =
        investments.find((t) => t._id === "withdrawal")
            ?.total ?? 0;

    const netSavings = income - expenses;

    const netAllocation = contributions - withdrawals;

    const unallocatedSavings = netSavings - netAllocation;

    const savingsRate =
        income > 0
            ? Number(
                ((netSavings / income) * 100).toFixed(2)
            )
            : null;

    return {
        month,
        year,
        currency: "INR",
        totalIncome: toRupees(income),
        totalExpenses: toRupees(expenses),
        netSavings: toRupees(netSavings),
        totalContributions: toRupees(contributions),
        totalWithdrawals: toRupees(withdrawals),
        netAllocation: toRupees(netAllocation),
        unallocatedSavings: toRupees(unallocatedSavings),
        savingsRate,
    };
};

// Calculate category-wise expenses

export const getCategoryExpenses = async (
    userId,
    filters = {}
) => {
    const { start, end } = getMonthRange(
        filters.month,
        filters.year
    );

    const categories = await Transaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(
                    String(userId)
                ),
                type: "expense",
                date: {
                    $gte: start,
                    $lt: end,
                }
            }
        },
        {
            $group: {
                _id: "$category",
                total: { $sum: "$amountInPaise" },
                count: { $sum: 1 },
            }
        },
        {
            $sort: { total: -1 }
        }
    ]);

    return categories.map((item) => ({
        category: item._id,
        amount: toRupees(item.total),
        transactionCount: item.count,
    }));
};

// Calculate investment allocations by type

export const getInvestmentSummary = async (
    userId,
    filters = {}
) => {
    const { start, end } = getMonthRange(
        filters.month,
        filters.year
    );

  const rows = await InvestmentTransaction.aggregate([
     {
        $match: {
            userId:new mongoose.Types.ObjectId(String(userId)),
            date: {
                $gte: start,
                $lt: end,
            },
        }
     },{
        $lookup: {
            from :"investments",
            localField: "investmentId",
            foreignField: "_id",
            as: "investment"
        }
     },{
        $unwind: "$investment"
     },{
        $match:{
            "investment.userId": new mongoose.Types.ObjectId(String(userId))
        }
     },{
        $group: {
            _id: "$type",
            contributions: {
                $sum: {
                    $cond:[
                        {$eq: ["$type", "contribution"]},
                        "$amountInPaise",
                        0
                    ]
            }
        },
            withdrawals: {
                $sum: {
                    $cond:[{$eq: ["$type", "withdrawal"]},
                    "$amountInPaise",
                    0]
                }
            }
     }
    }
  ])

    return rows.map((item) => ({
        type: item._id,
        contributions: toRupees(item.contributions),
        withdrawals: toRupees(item.withdrawals),
        netAllocation: toRupees(
            item.contributions - item.withdrawals
        ),
    }));
};