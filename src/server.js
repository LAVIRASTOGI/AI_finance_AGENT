import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import connectDB from "./config/db.js";
import { initializeModels } from "./models/index.js";

try {
    await connectDB();
    await initializeModels();
    const port = Number(process.env.PORT || 5000);
    const host = process.env.HOST || "127.0.0.1";
    createApp().listen(port, "0.0.0.0", () => console.log(`FinAgent AI listening on ${host}:${port}`));
} catch (error) {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
    await mongoose.disconnect();
}
