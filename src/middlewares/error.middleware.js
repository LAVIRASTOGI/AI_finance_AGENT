export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || err.status || 500;
    let message = err.message;

    if (err.name === "ValidationError") {
        statusCode = 400;

        message = Object.values(err.errors)
            .map((item) => item.message)
            .join(", ");
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID or field value";
    }

    if (err.code === 11000) {
        statusCode = 409;
        message = "Record already exists";
    }

    if (statusCode >= 500) {
        console.error(err.message);
        message = "Internal server error";
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
};