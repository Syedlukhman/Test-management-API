const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const httpStatus = require('http-status');
const ApiError = require('../utils/ApiError.utils'); // Add this import

const ROUNDS = 10;
const PEPPER = process.env.PASSWORD_PEPPER || '';

const decodeJwt = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const payload = jwt.verify(authHeader, 'authenticateDtest');
            var userId = payload._id;
            var userName = payload.firstName + " " + payload.lastName;
            var userEmail = payload.email
            var userType = payload.userType
        }
        req.admin = { userId, userName, userEmail, userType };
        return next();
    } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED,
            'Invalid or expired token',
            "INVALID_TOKEN"
        );
    }
};

function withPepper(pw) {
    return `${pw}${PEPPER}`;
}

async function hashPassword(plain) {
    try {
        const salt = await bcrypt.genSalt(ROUNDS);
        return bcrypt.hash(withPepper(plain), salt);
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR,
            'Error hashing password',
            "PASSWORD_HASH_ERROR"
        );
    }
}

async function verifyPassword(plain, hash) {
    try {
        return bcrypt.compare(withPepper(plain), hash);
    } catch (error) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR,
            'Error verifying password',
            "PASSWORD_VERIFY_ERROR"
        );
    }
}

module.exports = {
    decodeJwt,
    hashPassword,
    verifyPassword
}

