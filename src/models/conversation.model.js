import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        role: {
            type: String,
            enum: ["user", "assistant", "tool"],
            required: true,
        },

        content: {
            type: String,
            default: "",
        },

        toolCalls: {
            type: [mongoose.Schema.Types.Mixed],
            default: [],
        },

        toolName: {
            type: String,
        },
    },
    {
        timestamps: true,
    }
);

const conversationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        title: {
            type: String,
            default: "New Conversation",
        },

        messages: {
            type: [messageSchema],
            default: [],
        },

        summary: {
            type: String,
            default: "",
        },

        model: {
            type: String,
        },

        status: {
            type: String,
            enum: ["active", "archived"],
            default: "active",
        },
    },
    {
        timestamps: true,
        collection: "conversations",
    }
);

conversationSchema.index({
    userId: 1,
    updatedAt: -1,
});

export default mongoose.model(
    "Conversation",
    conversationSchema
);