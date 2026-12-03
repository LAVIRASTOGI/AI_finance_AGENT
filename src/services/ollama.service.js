import ollama from "../config/ollama.js";

export const generateResponse = async (message) => {
    // message is the user input that we want to send to the Ollama API for generating a response
  const response = await ollama.chat({
    // which model to use for generating responses
    model: process.env.OLLAMA_MODEL || "qwen3:4b",

    messages: [
      {
        // A system prompt provides instructions to the LLM about its role, behaviour and responsibilities.
// Without a system prompt, the model behaves like a general-purpose assistant.
// // With our system prompt, it is instructed to behave like a financial assistant.
        role: "system",
        content: `
          You are FinAgent AI, a personal finance assistant.

          Your responsibilities include helping users
          understand and manage:

          - Income
          - Expenses
          - Savings
          - Monthly budgets
          - Financial goals

          Use Indian Rupees (INR) as the default currency.
          Give clear, concise and helpful responses.
          Never invent financial records or claim to
          have saved or retrieved data from a database.
        `,
      },
      {
        // user role and the actual message from the user
        role: "user",
        content: message,
      },
    ],
// stream - give whole response at once, think - don't stream partial responses
    stream: false,
    think: false, // 	Disable thinking output for our selected model

    options: {
      temperature: 0.2, // Reduce randomness in generated responses
    },
  });

  return response.message.content;
};