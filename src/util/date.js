import  ApiError  from "./apiError.js";

export const getMonthRange = (month, year) => {
   const now = new Date();

    const m = Number(month ?? now.getMonth() + 1);
    const y = Number(year ?? now.getFullYear());

    if (
        !Number.isInteger(m) ||
        m < 1 ||
        m > 12 ||
        !Number.isInteger(y) ||
        y < 1900 ||
        y > 9998
    ) {
        throw new ApiError(400, "Invalid month or year");
    }

    // UTC- world wide time, UTC+0
    // India is UTC +05:30.
    const offset = 330 * 60 * 1000;

    const start = new Date(
        Date.UTC(y, m - 1, 1) - offset
    );

    const end = new Date(
        Date.UTC(y, m, 1) - offset
    );

    return {
        month: m,
        year: y,
        start,
        end,
    };
};