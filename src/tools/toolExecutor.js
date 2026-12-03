import Ajv from "ajv";
import mongoose from "mongoose";

import {
    allTools,
    toolHandlers,
    writeToolNames,
} from "./toolRegistry.js";

const ajv = new Ajv({
    allErrors: true,
});

// ==================================
// 1. COMPILE ALL TOOL VALIDATORS
// ==================================

const validators = new Map(
    allTools.map((tool) => [
        tool.function.name,
        ajv.compile(tool.function.parameters),
    ])
);

// ==================================
// 2. EXECUTE TOOL
// ==================================

export const executeTool = async (
    toolCall,
    userId,
    context
) => {

    const toolName = toolCall?.function?.name;

    const args = toolCall?.function?.arguments;

    const startedAt = Date.now();

    try {

        // Validate user context

        if (!mongoose.isObjectIdOrHexString(userId)) {
            throw new Error("Invalid user context");
        }

        // Find the validator

        const validate = validators.get(toolName);

        // Find the actual function

        const handler = toolHandlers.get(toolName);

        // Check whether the tool exists

        if (!validate || !handler) {
            return {
                success: false,
                toolName,
                error: "Unknown tool",
            };
        }

        // Validate arguments

        if (!validate(args)) {
            return {
                success: false,
                toolName,
                error: "Invalid tool arguments",
                details: ajv.errorsText(validate.errors),
            };
        }

        // Check additional safeguards for write tools

        if (writeToolNames.has(toolName)) {

            if (context?.allowWrites !== true) {
                return {
                    success: false,
                    toolName,
                    error: "Write permission is required",
                };
            }

            // Sort argument keys before comparison

            const sortedArgs = Object.fromEntries(
                Object.entries(args).sort(
                    ([a], [b]) => a.localeCompare(b)
                )
            );

            const executionKey = JSON.stringify({
                toolName,
                arguments: sortedArgs,
            });

            // Prevent an identical write within this request

            if (
                context.executedWrites.has(executionKey)
            ) {
                return {
                    success: false,
                    toolName,
                    error: "Duplicate write prevented",
                };
            }

            context.executedWrites.add(executionKey);
        }

        // Execute the actual tool

        const data = await handler(userId, args);

        // Return successful response

        return {
            success: true,
            toolName,
            data,
            executionTimeMs: Date.now() - startedAt,
        };

    } catch (error) {

        console.error(
            "Tool execution failed:",
            toolName,
            error.message
        );

        return {
            success: false,
            toolName,

            error:
                error.statusCode >= 400 &&
                error.statusCode < 500
                    ? error.message
                    : "Tool execution failed",

            executionTimeMs: Date.now() - startedAt,
        };
    }
};