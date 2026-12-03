import mongoose from "mongoose";
import { getMonthRange } from "../util/date.js";
import { toPaise } from "../util/money.js";
import Investment from "../models/investment.model.js";
import InvestmentTransaction from "../models/investmentTransaction.model.js";
import SavingsGoal from "../models/savingsGoal.model.js";
import ApiError from "../util/apiError.js";
import { INVESTMENT_TRANSACTION_TYPES, INVESTMENT_TYPES, RECORD_SOURCES } from "../constants/finance.constants.js";

const defaultInvestmentName = (type) =>
    String(type || "other")
        .split("_")
        .map((part) => part.toUpperCase())
        .join(" ");

// 1. Create an investment account
export const createInvestment = async (
    userId,
    data
) => {
    const name =
        typeof data.name === "string" && data.name.trim()
            ? data.name.trim()
            : defaultInvestmentName(data.type);

    return Investment.create({
        userId,
        name,
        type: data.type,
        provider: data.provider,
        investmentMode: data.investmentMode,
        frequency: data.frequency,
        startDate: data.startDate,
        maturityDate: data.maturityDate,
        notes: data.notes,
        recurringAmountInPaise:
            data.recurringAmount === undefined ||
                data.recurringAmount === 0
                ? 0
                : toPaise(data.recurringAmount),
    });
};

// 2. Get an investment account by ID
export const getInvestmentById = async (userId, investmentId) => {
    const investment = await Investment.findOne({
        _id: investmentId,
        userId,
    });

    if (!investment) {
        throw new ApiError(404, "Investment not found");
    }

    return investment;
};

// 3. Calculate net contributions and withdrawals for a specific investment account

export const getInvestmentTotals = async (userId, investmentId) => {
    const totals = await InvestmentTransaction.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                investmentId: new mongoose.Types.ObjectId(investmentId),
            },
        },{
            $group: {
                _id: "$type",
                totalAmountInPaise: { $sum: "$amountInPaise" },
            }
        }

    ]);

    const contributions = totals.find(t => t._id === "contribution")?.totalAmountInPaise || 0;
    const withdrawals = totals.find(t => t._id === "withdrawal")?.totalAmountInPaise || 0;
    return { contributions, withdrawals , netContributions: contributions - withdrawals };
}

//List  all investment accounts of a user with their net contributions and withdrawals
export const getInvestments = async (userId ,filter) => {
    if(filter && filter.type) {
        if(!INVESTMENT_TYPES.includes(filter.type)) {
            throw new ApiError(400, "Invalid investment type");
        }
    }
    const query = { userId };
    if (filter?.type !== undefined) {
        query.type = filter.type;
    }

    const investments = await Investment.find(query).lean();

    if (!investments.length) {
        return [];
    }

    return Promise.all(
        investments.map(async (investment) => {
            const totals = await getInvestmentTotals(userId, investment._id);
            return {
                ...investment,
                contributions: totals.contributions,
                withdrawals: totals.withdrawals,
                netContributions: totals.netContributions,
            };
        })
    );
}

// 5. Update investment information

export const updateInvestment = async (
    userId,
    investmentId,
    data
) => {
    const investment = await getInvestmentById(
        userId,
        investmentId
    );

    const allowedFields = [
        "name",
        "provider",
        "investmentMode",
        "frequency",
        "startDate",
        "maturityDate",
        "status",
        "notes",
    ];

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            investment[field] = data[field];
        }
    }

    if (data.recurringAmount !== undefined) {
        investment.recurringAmountInPaise =
            data.recurringAmount === 0
                ? 0
                : toPaise(data.recurringAmount);
    }

    if (data.currentValue !== undefined) {
        investment.currentValueInPaise =
            data.currentValue === 0
                ? 0
                : toPaise(data.currentValue);

        investment.valuationDate = new Date();
    }

    return investment.save();
};

export const deleteInvestment = async (userId, investmentId) => {
    const investment = await Investment.findOneAndDelete({
        _id: investmentId,
        userId,
    });

    if (!investment) {
        throw new ApiError(404, "Investment not found");
    }

    await Promise.all([
        InvestmentTransaction.deleteMany({ userId, investmentId: investment._id }),
        SavingsGoal.deleteMany({ userId, investmentId: investment._id }),
    ]);

    return {
        message: "Investment deleted successfully",
        investmentId: investment._id.toString(),
    };
};

export const recordInvestmentTransaction = async(userId, investmentId, data, source=RECORD_SOURCES[0]) => 
    {
     const investment = await getInvestmentById(userId, investmentId);
      
     if(!INVESTMENT_TRANSACTION_TYPES.includes(data.type)) {
        throw new ApiError(400, "Invalid transaction type");
     }

     if (
        data.type === "contribution" &&
        investment.status !== "active"
    ) {
        throw new ApiError(
            400,
            "Investment is not active"
        );

    }
        return InvestmentTransaction.create({
        userId,
        investmentId,
        type: data.type,
        amountInPaise: toPaise(data.amount),
        description: data.description,
        date: data.date,
        paymentMethod: data.paymentMethod,
        source,
    });
    }

    // 7. Get investment transaction history

export const getInvestmentHistory = async (
    userId,
    investmentId,
    filters = {}
) => {
    await getInvestmentById(userId, investmentId);

    const query = {
        userId,
        investmentId,
    };

    if (
        filters.month !== undefined ||
        filters.year !== undefined
    ) {
        const { start, end } = getMonthRange(
            filters.month,
            filters.year
        );

        query.date = {
            $gte: start,
            $lt: end,
        };
    }

    return InvestmentTransaction.find(query)
        .sort({ date: -1 })
        .limit(100)
        .lean();
};
