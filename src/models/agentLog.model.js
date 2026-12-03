import mongoose from "mongoose";

const agentLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        conversationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Conversation",
        },

        requestId: {
            type: String,
            required: true,
        },

        toolName: {
            type: String,
            required: true,
        },

        arguments: {
            type: mongoose.Schema.Types.Mixed,
        },

        result: {
            type: mongoose.Schema.Types.Mixed,
        },

        status: {
            type: String,
            enum: ["success", "failed"],
            required: true,
        },

        executionTimeMs: {
            type: Number,
            min: 0,
        },

        model: {
            type: String,
        },

        error: {
            type: String,
        },
    },
    {
        timestamps: true,
        collection: "agentlogs",
    }
);

agentLogSchema.index({
    userId: 1,
    createdAt: -1,
});

agentLogSchema.index({
    requestId: 1,
});

export default mongoose.model(
    "AgentLog",
    agentLogSchema
);