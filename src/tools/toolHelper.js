export const defineTool = (
    name,
    description,
    properties = {},
    required = []
) => {
    return {
        type: "function",

        function: {
            name,
            description,

            parameters: {
                type: "object",
                properties,
                required,
                additionalProperties: false,
            },
        },
    };
};

export const monthYearProperties = {
    month: {
        type: "integer",
        minimum: 1,
        maximum: 12,
        description: "Calendar month, from 1 to 12",
    },

    year: {
        type: "integer",
        minimum: 1900,
        maximum: 9998,
        description: "Four-digit calendar year",
    },
};

export const objectIdProperty = (description) => ({
    type: "string",
    pattern: "^[a-fA-F0-9]{24}$",
    description,
});