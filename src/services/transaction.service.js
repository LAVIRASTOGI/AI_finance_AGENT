import Transaction from "../models/transaction.model.js";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, RECORD_SOURCES, TRANSACTION_TYPES } from "../constants/finance.constants.js";
import { toPaise } from "../util/money.js";
import {getMonthRange} from "../util/date.js";
import ApiError from "../util/apiError.js";

const validateCategories = (type,category) => {
const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
if (!categories.includes(category) || !TRANSACTION_TYPES.includes(type)) {
    throw new ApiError(400, `Invalid type or category for transaction`);
}
}

// add transaction income or expense
export const createTransaction = (userId,data,source=RECORD_SOURCES[0])=>{

    validateCategories(data.type,data.category);

    return Transaction.create({
        userId,
        type: data.type,
        amountInPaise: toPaise(data.amount),
        category: data.category,
        description: data.description,
        date: data.date,
        paymentMethod: data.paymentMethod,
        source
    });

}

// get all transactions for a user
export const getTransactions = (userId,filters)=>{

    const query = { userId };

    if (filters.type) {
        if(!TRANSACTION_TYPES.includes(filters.type)){
            throw new ApiError(400, `Invalid transaction type`);
        }
        query.type = filters.type;
    }

    if (filters.category) {
        if (!EXPENSE_CATEGORIES.includes(filters.category) && !INCOME_CATEGORIES.includes(filters.category)) {
            throw new ApiError(400, `Invalid transaction category`);
        }
        query.category = filters.category;
    }

    if (filters.month && filters.year) {
       
        const { start, end } = getMonthRange(
            filters.month,
            filters.year
        );

        query.date = { $gte: start, $lte: end };
    }

    return Transaction.find(query).sort({date:-1}).limit(100).lean();
}

// get transaction by id
export const getTransactionById = async (
    userId,
    transactionId
) => {
    const transaction = await Transaction.findOne({
        _id: transactionId,
        userId,
    });

    if (!transaction) {
        throw new ApiError(404, "Transaction not found");
    }

    return transaction;
};

// update transaction by id
export const updateTransaction = async (
    userId,
    transactionId,
    data
) => {  

    const transaction = await getTransactionById(
        userId,
        transactionId
    );
    
    const allowedFields = ["type", "category", "description", "date", "paymentMethod"];

    for (const field of allowedFields) {    
        if (data[field] !== undefined) {
            transaction[field] = data[field];
        }
    }

  if(data.amount !== undefined){
    transaction.amountInPaise = toPaise(data.amount);
  }

  validateCategories(transaction.type,transaction.category);
  return transaction.save();
}

// 5. Delete a transaction

export const deleteTransaction = async (
    userId,
    transactionId
) => {
    const transaction =
        await Transaction.findOneAndDelete({
            _id: transactionId,
            userId,
        });

    if (!transaction) {
        throw new ApiError(404, "Transaction not found");
    }

    return {
        message: "Transaction deleted successfully",
        transactionId,
    };
};