import {
    runFinanceAgent,
} from "../agents/finance.agent.js";

import {
    asyncHandler,
} from "../util/asyncHandler.js";

import 
    ApiError  from "../util/apiError.js";

export const chat = asyncHandler(
    async (req, res) => {

        const {
            message,
            allowWrites = false,
        } = req.body ?? {};

        // Validate message

        if (
            typeof message !== "string" ||
            !message.trim()
        ) {
            throw new ApiError(
                400,
                "Message is required"
            );
        }

        if (message.length > 4000) {
            throw new ApiError(
                400,
                "Message is too long"
            );
        }

        // Validate write permission

        if (typeof allowWrites !== "boolean") {
            throw new ApiError(
                400,
                "allowWrites must be a boolean"
            );
        }

        // Get user from authentication middleware

        const userId = req.user._id;

        // Execute AI agent

        const result = await runFinanceAgent(
            userId,
            message.trim(),
            allowWrites
        );

        // Return response

        return res.status(200).json({
            success: true,

            data: {
                message,

                reply: result.reply,

                toolsUsed: result.toolsUsed,
            },
        });
    }
);
