
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        passwordHash: {
            type: String,
            required: true,
            select: false,
        },

        passwordVersion: { type: Number, default: 0, select: false },

        currency: {
            type: String,
            enum: ["INR"],
            default: "INR",
        },

        timezone: {
            type: String,
            default: "Asia/Kolkata",
        },
    },
    {
        timestamps: true,
        collection: "users",
    }
);

export default mongoose.model("User", userSchema);
