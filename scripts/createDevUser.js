
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

import connectDB from "../src/config/db.js";
import User from "../src/models/user.model.js";

const createDevUser = async () => {
    try {
        if (process.env.NODE_ENV !== "development") {
            throw new Error("Development mode required");
        }

        await connectDB();
        await User.init();

        let user = await User.findOne({
            email: "demo@finagent.local",
        });

        if (!user) {
            // const password = randomBytes(32).toString("hex");
            const password = "demo1234"; // Use a fixed password for development

            const passwordHash = await bcrypt.hash(
                password,
                12
            );

            user = await User.create({
                name: "Demo User",
                email: "demo@finagent.local",
                passwordHash,
            });
        }

        console.log("Development User ID:", user._id.toString());

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createDevUser();