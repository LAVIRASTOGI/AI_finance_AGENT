import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import chatRoutes from "./router/chat.routes.js";
import financeRoutes from "./router/finance.routes.js";
import { createAuthRouter } from "./router/auth.routes.js";
import { getCookieToken } from "./middlewares/auth.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";

export function createApp() {
    const app = express();
    const origins = (process.env.FRONTEND_URL || "http://localhost:3000").split(",").map((value) => value.trim());
    app.disable("x-powered-by");
    app.use(cors({
        // No Origin header = native mobile / server clients — allow those through.
        origin(origin, callback) {
            if (!origin || origins.includes(origin)) return callback(null, true);
            return callback(null, false);
        },
        credentials: true,
        maxAge: 600,
        allowedHeaders: ["Content-Type", "Authorization", "X-FinAgent-Client"],
        exposedHeaders: ["Set-Cookie"],
    }));
    app.use((req, res, next) => {
        const changesState = !["GET", "HEAD", "OPTIONS"].includes(req.method);
        if (!changesState) return next();

        const client = req.get("x-finagent-client");
        // Mobile apps authenticate with Bearer tokens — skip browser CSRF checks.
        if (client === "native") return next();

        const origin = req.get("origin");
        if ((origin && !origins.includes(origin)) || (getCookieToken(req) && client !== "web")) {
            return res.status(403).json({ success: false, message: "Request origin is not allowed" });
        }
        next();
    });

    app.use(express.json({ limit: "100kb" }));

    app.get("/api/health", (req, res) => {
        const connected = mongoose.connection.readyState === 1;
        return res.status(connected ? 200 : 503).json({
            success: connected,
            message: "FinAgent AI backend",
            database: connected ? "connected" : "disconnected",
        });
    });

    app.use("/api/auth", createAuthRouter());
    app.use("/api/chat", chatRoutes);
    app.use("/api", financeRoutes);
    app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
    app.use(errorHandler);
    return app;
}
