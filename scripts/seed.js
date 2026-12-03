import "dotenv/config";
import mongoose from "mongoose";
import { createHash } from "node:crypto";

import connectDB from "../src/config/db.js";

import {
    User,
    Transaction,
    Investment,
    InvestmentTransaction,
    Budget,
    SavingsGoal,
    initializeModels,
} from "../src/models/index.js";

import { toPaise } from "../src/util/money.js";

const userId = process.env.DEV_USER_ID;

// Create predictable IDs so rerunning the script
// does not duplicate previously seeded records.

const seedId = (key) => {
    const hash = createHash("sha256")
        .update(`finagent-seed-v1:${userId}:${key}`)
        .digest("hex")
        .slice(0, 24);

    return new mongoose.Types.ObjectId(hash);
};

// Create dates in Indian Standard Time

const getDate = (month, day) => {
    return new Date(
        `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}T10:00:00+05:30`
    );
};

// Insert a record only if it doesn't already exist

let inserted = 0;
let skipped = 0;

const seedRecord = async (Model, key, data) => {
    const _id = seedId(key);

    const existing = await Model.findById(_id);

    if (existing) {
        skipped++;
        return existing;
    }

    const record = await Model.create({
        ...data,
        _id,
        userId,
    });

    inserted++;

    return record;
};

// ====================================
// 1. INCOME AND EXPENSES
// ====================================

const seedTransactions = async () => {

    const monthlyData = [
        {
            month: 9,

            income: [90000, 10000, 5000],

            expenses: [
                30000, 5000, 3500, 2500,
                2000, 1500, 2000, 1500,
            ],
        },
        {
            month: 10,

            income: [90000, 15000, 5000],

            expenses: [
                30000, 6000, 4000, 3500,
                2500, 2000, 2500, 1500,
            ],
        },
        {
            month: 11,

            income: [90000, 18000, 7000],

            expenses: [
                30000, 6500, 5000, 4000,
                3000, 2500, 2000, 1500,
            ],
        },
    ];

    const incomeCategories = [
        ["salary", "Monthly salary"],
        ["freelance", "Freelance project"],
        ["business", "Academy earnings"],
    ];

    const expenseCategories = [
        ["rent", "Apartment rent"],
        ["groceries", "Monthly groceries"],
        ["shopping", "Clothes and shopping"],
        ["food", "Restaurants and food delivery"],
        ["travel", "Travel expenses"],
        ["utilities", "Electricity and internet"],
        ["healthcare", "Medical expenses"],
        ["entertainment", "Movies and entertainment"],
    ];

    for (const data of monthlyData) {

        // Create income records

        for (let i = 0; i < data.income.length; i++) {

            const [category, description] =
                incomeCategories[i];

            await seedRecord(
                Transaction,
                `income-${data.month}-${i}`,
                {
                    type: "income",
                    amountInPaise: toPaise(data.income[i]),
                    category,
                    description,
                    date: getDate(data.month, [1, 15, 25][i]),
                    paymentMethod: "bank_transfer",
                    source: "manual",
                }
            );
        }

        // Create expense records

        for (let i = 0; i < data.expenses.length; i++) {

            const [category, description] =
                expenseCategories[i];

            await seedRecord(
                Transaction,
                `expense-${data.month}-${i}`,
                {
                    type: "expense",
                    amountInPaise: toPaise(data.expenses[i]),
                    category,
                    description,
                    date: getDate(data.month, i * 3 + 2),
                    paymentMethod: "upi",
                    source: "manual",
                }
            );
        }
    }

    console.log("Income and expenses seeded");
};

// ====================================
// 2. INVESTMENT ACCOUNTS
// ====================================

const seedInvestments = async () => {

    const investments = [
        {
            key: "ppf",
            name: "My PPF Account",
            type: "ppf",
            provider: "SBI",
            investmentMode: "manual",
            recurringAmount: 5000,
            frequency: "monthly",
        },
        {
            key: "sip",
            name: "Monthly Mutual Fund SIP",
            type: "mutual_fund",
            provider: "Groww",
            investmentMode: "sip",
            recurringAmount: 15000,
            frequency: "monthly",
        },
        {
            key: "fd",
            name: "SBI Fixed Deposit",
            type: "fd",
            provider: "SBI",
            investmentMode: "lumpsum",
            recurringAmount: 0,
            frequency: "none",
        },
        {
            key: "emergency",
            name: "Emergency Fund Account",
            type: "emergency_fund",
            provider: "HDFC",
            investmentMode: "manual",
            recurringAmount: 5000,
            frequency: "monthly",
        },
        {
            key: "laptop",
            name: "Laptop Savings Account",
            type: "savings_account",
            provider: "ICICI",
            investmentMode: "manual",
            recurringAmount: 5000,
            frequency: "monthly",
        },
        {
            key: "vacation",
            name: "Vacation Savings Account",
            type: "savings_account",
            provider: "HDFC",
            investmentMode: "manual",
            recurringAmount: 5000,
            frequency: "monthly",
        },
    ];

    for (const investment of investments) {

        const {
            key,
            recurringAmount,
            ...details
        } = investment;

        await seedRecord(
            Investment,
            `investment-${key}`,
            {
                ...details,

                recurringAmountInPaise:
                    recurringAmount === 0
                        ? 0
                        : toPaise(recurringAmount),

                startDate: getDate(9, 1),
                status: "active",
            }
        );
    }

    console.log("Investment accounts seeded");
};

// ====================================
// 3. INVESTMENT CONTRIBUTIONS
// ====================================

const seedInvestmentTransactions = async () => {

    const contributions = [
        // September

        [9, 5, "ppf", 5000],
        [9, 10, "sip", 15000],
        [9, 15, "fd", 20000],
        [9, 20, "vacation", 5000],

        // October

        [10, 5, "ppf", 5000],
        [10, 10, "sip", 15000],
        [10, 15, "emergency", 5000],
        [10, 20, "vacation", 5000],

        // November

        [11, 5, "ppf", 5000],
        [11, 10, "sip", 15000],
        [11, 15, "laptop", 5000],
        [11, 20, "emergency", 5000],
    ];

    for (const [month, day, key, amount] of contributions) {

        await seedRecord(
            InvestmentTransaction,
            `contribution-${month}-${day}-${key}`,
            {
                investmentId: seedId(`investment-${key}`),
                type: "contribution",
                amountInPaise: toPaise(amount),
                date: getDate(month, day),
                description: `Monthly ${key} contribution`,
                paymentMethod: "bank_transfer",
                source: "manual",
            }
        );
    }

    console.log("Investment contributions seeded");
};

// ====================================
// 4. BUDGETS
// ====================================

const seedBudgets = async () => {

    const budgets = [
        [9, "all", 50000],
        [9, "shopping", 5000],

        [10, "all", 50000],
        [10, "shopping", 5000],

        [11, "all", 55000],
        [11, "shopping", 4000],
    ];

    for (const [month, category, limit] of budgets) {

        // Respect existing budgets for the same month
        // and category.

        const existing = await Budget.findOne({
            userId,
            month,
            year: 2026,
            category,
        });

        if (existing) {
            skipped++;
            continue;
        }

        await seedRecord(
            Budget,
            `budget-${month}-${category}`,
            {
                month,
                year: 2026,
                category,
                limitInPaise: toPaise(limit),
            }
        );
    }

    console.log("Budgets seeded");
};

// ====================================
// 5. SAVINGS GOALS
// ====================================

const seedSavingsGoals = async () => {

    const goals = [
        {
            key: "laptop",
            name: "Buy AI Development Laptop",
            targetAmount: 150000,
            targetDate: "2027-06-30",
            priority: "high",
        },
        {
            key: "emergency",
            name: "Build Emergency Fund",
            targetAmount: 200000,
            targetDate: "2027-12-31",
            priority: "high",
        },
        {
            key: "vacation",
            name: "International Vacation",
            targetAmount: 100000,
            targetDate: "2027-10-01",
            priority: "medium",
        },
    ];

    for (const goal of goals) {

        const investmentId = seedId(
            `investment-${goal.key}`
        );

        const existing = await SavingsGoal.findOne({
            userId,
            investmentId,
        });

        if (existing) {
            skipped++;
            continue;
        }

        await seedRecord(
            SavingsGoal,
            `goal-${goal.key}`,
            {
                name: goal.name,
                investmentId,
                targetAmountInPaise:
                    toPaise(goal.targetAmount),
                targetDate: new Date(goal.targetDate),
                priority: goal.priority,
                status: "active",
            }
        );
    }

    console.log("Savings goals seeded");
};

// ====================================
// MAIN SEED FUNCTION
// ====================================

const seedDatabase = async () => {
    try {

        if (process.env.NODE_ENV !== "development") {
            throw new Error(
                "Seeding is allowed only in development"
            );
        }

        if (!mongoose.isObjectIdOrHexString(userId)) {
            throw new Error("Invalid DEV_USER_ID");
        }

        await connectDB();
        await initializeModels();

        const user = await User.findById(userId);

        if (!user) {
            throw new Error("Development user not found");
        }

        console.log(`Seeding data for ${user.name}`);

        await seedTransactions();
        await seedInvestments();
        await seedInvestmentTransactions();
        await seedBudgets();
        await seedSavingsGoals();

        console.log("-------------------------");
        console.log("Database seeding completed");
        console.log(`Records inserted: ${inserted}`);
        console.log(`Records skipped: ${skipped}`);
        console.log("-------------------------");

    } catch (error) {

        console.error("Seeding failed:", error.message);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
};

seedDatabase();