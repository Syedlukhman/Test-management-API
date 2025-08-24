// const ApiError = require("../utils/ApiError.utils"); // Custom API error class
// const httpStatus = require("http-status");

// // Middleware to convert generic errors into ApiError instances
// const errorConverter = (err) => {
//     if (err instanceof ApiError) return err;

//     // If not an ApiError, create a new ApiError with default values
//     const statusCode = httpStatus.INTERNAL_SERVER_ERROR; // Default status code (500)
//     const message = err.message || httpStatus[statusCode]; // Error message or default HTTP status text
//     const messageCode = "UNEXPECTED_ERROR"; // Custom message code for unexpected errors

//     const iApiError = new ApiError(
//         statusCode,
//         message,
//         messageCode,
//     );

//     return iApiError;
// };


// // Middleware to handle errors and send the response

// const errorHandler = (iApiError) => {
//     const { statusCode, messageCode, message, data } = iApiError;// Destructure properties from the ApiError


//     // Construct the error response object
//     const errorResponse = {
//         status: statusCode, // The HTTP status code
//         message, // The error message
//         // stack, // The stack trace (useful for debugging, often hidden in production)
//     };
//     return errorResponse;
// };


// // Export both middlewares for use in other parts of the app
// module.exports = { errorHandler, errorConverter };


const ApiError = require("../utils/ApiError.utils");
const httpStatus = require("http-status");

// Middleware to convert generic errors into ApiError instances
const errorConverter = (err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
        const message = error.message || httpStatus[statusCode];
        const messageCode = "UNEXPECTED_ERROR";

        error = new ApiError(
            statusCode,
            message,
            messageCode,
        );
    }

    next(error);
};

// Middleware to handle errors and send the response
const errorHandler = (err, req, res, next) => {
    let { statusCode, message, messageCode, data } = err;

    // Default values if not set
    statusCode = statusCode || 500;
    message = message || 'Internal Server Error';

    // Send JSON response (not HTML)
    res.status(statusCode).json({
        success: false,
        status: statusCode,
        message,
        messageCode,
    });
};

module.exports = { errorHandler, errorConverter };