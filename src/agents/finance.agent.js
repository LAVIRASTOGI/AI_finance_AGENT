import ollama from "../config/ollama.js";

import {
    allTools,
    writeToolNames,
} from "../tools/toolRegistry.js";

import {
    executeTool,
} from "../tools/toolExecutor.js";

import {
    getFinanceSystemPrompt,
} from "../prompts/finance.prompt.js";

const MAX_ITERATIONS = 8;
const MAX_TOOL_CALLS = 12;

// ==================================
// 1. EXTRACT ERROR MESSAGE
// ==================================

const getErrorMessage = (result) => {

    if (typeof result?.error === "string") {
        return result.error;
    }

    return (
        result?.error?.message ||
        result?.message ||
        "Unknown tool execution error."
    );
};

// ==================================
// 2. BUILD AGENT RESPONSE
// ==================================

const buildAgentResponse = ({
    reply = "",
    toolExecutions = [],
    agentError = null,
}) => {

    const successfulTools = toolExecutions.filter(
        (tool) => tool.result?.success === true
    );

    const failedTools = toolExecutions.filter(
        (tool) => tool.result?.success !== true
    );

    const errors = failedTools.map((tool) => ({
        toolName: tool.toolName,
        arguments: tool.arguments,
        message: getErrorMessage(tool.result),
    }));

    // Determine overall execution status

    let status = "success";

    if (failedTools.length > 0 || agentError) {

        status = successfulTools.length > 0
            ? "partial_success"
            : "failed";
    }

    let finalReply = reply?.trim() || "";

    // Generate fallback response if LLM content is empty

    if (!finalReply) {

        if (status === "partial_success") {

            finalReply =
                "Your request was partially completed.";

        } else if (status === "failed") {

            finalReply =
                "The requested operations could not be completed.";

        } else if (successfulTools.length > 0) {

            finalReply =
                `${successfulTools.length} operation(s) completed successfully.`;

        } else {

            finalReply =
                "The agent did not generate a response.";
        }
    }

    // Always display failed tool details

    if (failedTools.length > 0) {

        const errorDetails = errors.map(
            (error, index) =>
                `${index + 1}. ${error.toolName}: ${error.message}`
        );

        finalReply +=
            "\n\nExecution Summary:" +
            `\nSuccessful: ${successfulTools.length}` +
            `\nFailed: ${failedTools.length}` +
            "\n\nErrors:\n" +
            errorDetails.join("\n");
    }

    // Display agent-level errors

    if (agentError) {

        finalReply +=
            `\n\nAgent Error: ${agentError}`;
    }

    return {
        success: status === "success",

        status,

        reply: finalReply,

        summary: {
            total: toolExecutions.length,
            successful: successfulTools.length,
            failed: failedTools.length,
        },

        errors,

        agentError,

        toolsUsed: toolExecutions,
    };
};

// ==================================
// 3. RUN FINANCE AGENT
// ==================================

export const runFinanceAgent = async (
    userId,
    userMessage,
    allowWrites = false
) => {

    const model =
        process.env.OLLAMA_MODEL || "qwen3:4b";

    // ==================================
    // 4. PREPARE EXECUTION CONTEXT
    // ==================================

    const context = {
        allowWrites: allowWrites === true,
        executedWrites: new Set(),
    };

    // Select tools based on write permissions

    const availableTools = context.allowWrites
        ? allTools
        : allTools.filter(
            (tool) =>
                !writeToolNames.has(tool.function.name)
        );

    const availableToolNames = new Set(
        availableTools.map(
            (tool) => tool.function.name
        )
    );

    // ==================================
    // 5. PREPARE MESSAGES
    // ==================================

    const messages = [
        {
            role: "system",
            content: getFinanceSystemPrompt(
                context.allowWrites
            ),
        },
        {
            role: "user",
            content: userMessage,
        },
    ];

    const toolExecutions = [];

    let totalToolCalls = 0;

    // ==================================
    // 6. START AGENT LOOP
    // ==================================

    try {

        for (
            let iteration = 0;
            iteration < MAX_ITERATIONS;
            iteration++
        ) {

            console.log(
                `Agent iteration: ${iteration + 1}`
            );

            // ==================================
            // 7. CALL OLLAMA
            // ==================================

            const response = await ollama.chat({
                model,

                messages,

                tools: availableTools,

                stream: false,

                think: true,

                options: {
                    temperature: 0.1,
                    num_ctx: 8192,
                    num_predict: 4096,
                },
            });

            const assistantMessage =
                response.message;

            const toolCalls =
                assistantMessage.tool_calls || [];

            console.log("Ollama metadata:", {
                model: response.model,
                done: response.done,
                doneReason: response.done_reason,
                promptTokens: response.prompt_eval_count,
                generatedTokens: response.eval_count,
                thinkingLength:
                    assistantMessage.thinking?.length || 0,
                contentLength:
                    assistantMessage.content?.length || 0,
                toolCalls: toolCalls.length,
            });

            console.log(
                "Assistant content:",
                assistantMessage.content
            );

            console.log(
                "Requested tools:",
                toolCalls.map(
                    (call) => call.function.name
                )
            );

            // ==================================
            // 8. PRESERVE ASSISTANT RESPONSE
            // ==================================

            messages.push(assistantMessage);

            // ==================================
            // 9. NO MORE TOOLS REQUIRED
            // ==================================

            if (toolCalls.length === 0) {

                return buildAgentResponse({
                    reply: assistantMessage.content,
                    toolExecutions,
                });
            }

            // ==================================
            // 10. CHECK TOOL EXECUTION LIMIT
            // ==================================

            if (
                totalToolCalls + toolCalls.length >
                MAX_TOOL_CALLS
            ) {

                return buildAgentResponse({
                    reply:
                        "The agent could not complete all requested operations.",

                    toolExecutions,

                    agentError:
                        "Maximum tool execution limit reached. Check completed operations before retrying.",
                });
            }

            totalToolCalls += toolCalls.length;

            // ==================================
            // 11. EXECUTE REQUESTED TOOLS
            // ==================================

            for (const toolCall of toolCalls) {

                const toolName =
                    toolCall.function.name;

                const args =
                    toolCall.function.arguments;

                console.log(
                    "Executing tool:",
                    toolName
                );

                let result;

                try {

                    // ==================================
                    // 12. VALIDATE TOOL PERMISSION
                    // ==================================

                    if (!availableToolNames.has(toolName)) {

                        result = {
                            success: false,

                            toolName,

                            error: writeToolNames.has(toolName)
                                ? "Write operations are not permitted."
                                : "Requested tool is not available.",
                        };

                    } else {

                        // Execute actual tool

                        result = await executeTool(
                            toolCall,
                            userId,
                            context
                        );

                        // Validate tool response

                        if (
                            !result ||
                            typeof result.success !== "boolean"
                        ) {

                            result = {
                                success: false,

                                toolName,

                                error:
                                    "Tool returned an invalid execution response. Check operation status before retrying.",
                            };
                        }
                    }

                } catch (error) {

                    // ==================================
                    // 13. HANDLE INDIVIDUAL TOOL ERROR
                    // ==================================

                    console.error(
                        "Tool execution failed:",
                        toolName,
                        error
                    );

                    const statusCode =
                        error?.statusCode ||
                        error?.status ||
                        500;

                    result = {
                        success: false,

                        toolName,

                        error:
                            statusCode >= 400 &&
                            statusCode < 500
                                ? error.message
                                : "Tool execution failed. Check operation status before retrying.",

                        statusCode,
                    };
                }

                console.log(
                    "Tool result:",
                    JSON.stringify(result, null, 2)
                );

                // ==================================
                // 14. STORE EXECUTION DETAILS
                // ==================================

                toolExecutions.push({
                    toolName,
                    arguments: args,
                    result,
                });

                console.log(
                    "Tool success:",
                    result.success
                );

                if (!result.success) {

                    console.error(
                        "Tool failed:",
                        toolName,
                        getErrorMessage(result)
                    );
                }

                // ==================================
                // 15. SEND TOOL RESULT TO LLM
                // ==================================

                messages.push({
                    role: "tool",

                    tool_name: toolName,

                    content: JSON.stringify(result),
                });
            }

            // ==================================
            // 16. CONTINUE NEXT ITERATION
            // ==================================

            // Ollama receives all previous tool results
            // and decides whether to call additional tools
            // or generate the final response.
        }

        // ==================================
        // 17. MAX ITERATIONS REACHED
        // ==================================

        return buildAgentResponse({
            reply:
                "The agent could not complete the entire request.",

            toolExecutions,

            agentError:
                "Maximum agent iterations reached. Check completed operations before retrying.",
        });

    } catch (error) {

        // ==================================
        // 18. HANDLE LLM OR AGENT FAILURE
        // ==================================

        console.error(
            "Finance agent error:",
            error
        );

        return buildAgentResponse({
            reply: toolExecutions.length > 0
                ? "The agent could not finish your request. Check the completed operations before retrying."
                : "The AI agent could not process your request.",

            toolExecutions,

            agentError:
                "Unable to complete agent execution.",
        });
    }
};