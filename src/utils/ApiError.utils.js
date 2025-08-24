class ApiError extends Error {
    constructor(
        statusCode,
        message,
        messageCode,
        stack,
    ) {
        super(message);
        this.statusCode = statusCode;
        this.messageCode = messageCode ?? "UNDEFINED_ERROR";
        Error.captureStackTrace(this, this.constructor);
    }
}
module.exports = ApiError;

