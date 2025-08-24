const Joi = require('joi');
const ApiError = require('../utils/ApiError.utils');
const httpStatus = require('http-status');

// Common validation patterns
const commonPatterns = {
    email: Joi.string().email().required()
        .messages({
            'string.email': 'Please provide a valid email address',
            'any.required': 'Email is required'
        }),

    password: Joi.string().min(6).required()
        .messages({
            'string.empty': 'Password is required',
            'any.required': 'Password is required'
        }),

    name: (fieldName) =>
        Joi.string().required()
            .messages({
                'string.empty': `${fieldName} is required`,
                'any.required': `${fieldName} is required`
            }),

    objectId: Joi.string().hex().length(24)
        .messages({
            'string.hex': 'Should be a valid MongoDB ObjectId',
            'string.length': 'Should be 24 characters long'
        }),

    userType: Joi.string().valid('user', 'admin')
        .messages({
            'any.only': 'User type must be either "user" or "admin"'
        }),

    testLevel: Joi.string().valid('A1', 'A2', 'B1', 'B2')
        .messages({
            'string.base': 'Level should be a string',
            'any.only': 'Level must be either "A1", "A2", "B1" or "B2"'
        })
};

// Validation schemas
const schemas = {
    login: Joi.object({
        email: commonPatterns.email,
        password: commonPatterns.password,
    }),

    addUser: Joi.object({
        firstName: commonPatterns.name('First name'),
        lastName: commonPatterns.name('Last name'),
        email: commonPatterns.email,
        userType: commonPatterns.userType.required()
            .messages({ 'any.required': 'User type is required' })
    }),

    updateUser: Joi.object({
        firstName: commonPatterns.name('First name').optional(),
        lastName: commonPatterns.name('Last name').optional(),
        email: commonPatterns.email.optional(),
        userType: commonPatterns.userType.optional(),
        status: Joi.string().valid('enabled', 'disabled').optional(),
        loginExpiry: Joi.string().optional()
    }).min(1),

    prompt: Joi.object({
        type: Joi.string().valid('email', 'letter').required()
            .messages({
                'any.only': 'Type must be either "email" or "letter"',
                'any.required': 'Type is required'
            }),
        title: Joi.string().required()
            .messages({
                'string.empty': 'Title is required',
                'any.required': 'Title is required'
            }),
        instructions: Joi.string().max(1000).required()
            .messages({
                'string.empty': 'Instructions are required',
                'any.required': 'Instructions are required'
            })
    }),

    createTest: Joi.object({
        level: commonPatterns.testLevel.required()
            .messages({ 'any.required': 'Level is required' }),
        assignedTo: Joi.object({
            _id: commonPatterns.objectId,
            name: Joi.string()
        }).optional(),
        type: Joi.string().valid('email', 'letter').required()
            .messages({
                'any.only': 'Test item type must be either "email" or "letter"',
                'any.required': 'Test item type is required'
            }),
        title: Joi.string().required()
            .messages({
                'string.empty': 'Test item title is required',
                'any.required': 'Test item title is required'
            }),
        instructions: Joi.string().max(1000).required()
            .messages({
                'string.empty': 'Test item instructions are required',
                'any.required': 'Test item instructions are required',
            })
    }),

    getPrompts: Joi.object({
        promptIds: Joi.array().items(commonPatterns.objectId).optional()
            .messages({
                'array.base': 'Prompt IDs should be an array',
                'array.min': 'At least one prompt ID is required',
                'any.required': 'Prompt IDs are required'
            })
    }),
    getTests: Joi.object({
        userIds: Joi.array().items(commonPatterns.objectId).optional()
            .messages({
                'array.base': 'User IDs should be an array',
            }),
        status: Joi.string().valid('In Progress', 'In Review', 'Assessed').optional(),
    }),
    updateTest: Joi.object({
        _id: commonPatterns.objectId.required(),
        status: Joi.string().valid('In Progress', 'In Review', 'Assessed').optional(),
        assessment: Joi.object({
            score: Joi.number().min(0).max(100).optional(),
            maxScore: Joi.number().min(0).max(100).optional(),
            grade: Joi.string().valid('A', 'B', 'C', 'D', 'F').optional(),
            remarks: Joi.string().optional(),
            recommendation: Joi.string().optional()
        }).optional(),
        assignedTo: Joi.object({
            _id: commonPatterns.objectId,
            name: Joi.string()
        }).optional(),
        content: Joi.string().min(1).max(1800).optional()
    }).min(1),

    deleteTests: Joi.object({
        testIds: Joi.array().items(commonPatterns.objectId).min(1).required()
            .messages({
                'array.base': 'Test IDs should be an array',
                'array.min': 'At least one test ID is required',
                'any.required': 'Test IDs are required'
            })
    })
};

// Generic validation middleware factory
const createValidator = (schema, source = 'body') => {
    return (req, res, next) => {
        console.log(req.body)
        const data = source === 'query' ? req.query : req.body;
        const { error } = schema.validate(data, { abortEarly: false, allowUnknown: true });

        if (error) {
            const errorMessage = error.details.map(detail => detail.message).join(', ');
            throw new ApiError(
                httpStatus.BAD_REQUEST,
                errorMessage,
                'VALIDATION_ERROR'
            );
        }
        next();
    };
};

// Export validation middleware functions
module.exports = {
    validateLogin: createValidator(schemas.login),
    validateAddUser: createValidator(schemas.addUser),
    validateUpdateUser: createValidator(schemas.updateUser),
    validatePrompt: createValidator(schemas.prompt),
    validateCreateTest: createValidator(schemas.createTest),
    validateGetPrompts: createValidator(schemas.getPrompts),
    validateUpdateTest: createValidator(schemas.updateTest),
    validateDeleteTests: createValidator(schemas.deleteTests),
    validateGetTests: createValidator(schemas.getTests),
};