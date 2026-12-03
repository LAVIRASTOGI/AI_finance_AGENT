import "dotenv/config";

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

import connectDB from "./config/db.js";

import {
    initializeModels,
} from "./models/index.js";

import chatRoutes from "./router/chat.routes.js";
import financeRoutes from "./router/finance.routes.js";

import {
    errorHandler,
} from "./middlewares/error.middleware.js";

const app = express();

const PORT = process.env.PORT || 5000;

// Global middlewares

app.use(
    cors({
        origin:
            process.env.FRONTEND_URL ||
            "http://localhost:3000",
    })
);

app.use(express.json({ limit: "100kb" }));

// Health check

app.get("/api/health", (req, res) => {
    const connected =
        mongoose.connection.readyState === 1;

    return res.status(connected ? 200 : 503).json({
        success: connected,
        message: "FinAgent AI backend",
        database: connected
            ? "connected"
            : "disconnected",
    });
});

// AI chat routes from Step 1

app.use("/api/chat", chatRoutes);

// Financial routes from Step 3

app.use("/api", financeRoutes);

// Invalid routes

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// Error middleware must be registered last

app.use(errorHandler);

// Start server

const startServer = async () => {
    try {
        await connectDB();

        await initializeModels();

        app.listen(PORT, "127.0.0.1", () => {
            console.log(
                `FinAgent AI running on port ${PORT}`
            );
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();