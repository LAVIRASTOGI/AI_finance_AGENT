import mongoose from "mongoose";
import User from "../models/user.model.js";
import ApiError  from "../util/apiError.js";
import { asyncHandler } from "../util/asyncHandler.js";

export const devAuth = asyncHandler(
    async (req, res, next) => {
        if (process.env.NODE_ENV !== "development") {
            throw new ApiError(403, "Development access only");
        }

        const userId = process.env.DEV_USER_ID;

        if (!mongoose.isObjectIdOrHexString(userId)) {
            throw new ApiError(503, "Configure DEV_USER_ID");
        }

        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(401, "Development user not found");
        }

        req.user = user;

        next();
    }
);
