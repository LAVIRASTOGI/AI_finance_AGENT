import ApiError from "./apiError.js";

export const toPaise = (amount) => {
    const value = String(amount).trim();

    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        throw new ApiError(400, "Invalid currency amount");
    }

    const [rupees, fraction = ""] = value.split(".");

    const paise =
        Number(rupees) * 100 +
        Number(fraction.padEnd(2, "0"));

    if (
        !Number.isSafeInteger(paise) ||
        paise <= 0
    ) {
        throw new ApiError(400, "Invalid amount");
    }

    return paise;
};

export const toRupees = (paise) => {
    return paise / 100;
};

export const formatCurrency = (paise) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
    }).format(toRupees(paise));
};