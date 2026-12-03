import User from "./user.model.js";
import Transaction from "./transaction.model.js";
import Investment from "./investment.model.js";
import InvestmentTransaction from "./investmentTransaction.model.js";
import Budget from "./budget.model.js";
import SavingsGoal from "./savingsGoal.model.js";
import Conversation from "./conversation.model.js";
import AgentLog from "./agentLog.model.js";
import Session from "./session.model.js";

const models = [
    User,
    Transaction,
    Investment,
    InvestmentTransaction,
    Budget,
    SavingsGoal,
    Conversation,
    AgentLog,
    Session,
];

export const initializeModels = async () => {
    await Promise.all(
        models.map((model) => model.init())
    );

    console.log("All database models initialized");
};

export {
    User,
    Transaction,
    Investment,
    InvestmentTransaction,
    Budget,
    SavingsGoal,
    Conversation,
    AgentLog,
};
