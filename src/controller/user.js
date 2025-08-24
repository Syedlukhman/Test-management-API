
const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const { hashPassword, verifyPassword } = require('../middleware/index');
const randomatic = require('randomatic');
const { ObjectId } = require('mongodb');
const { sendEmail } = require('../config/index');
const moment = require('moment');
const _ = require('lodash');
const ApiError = require('../utils/ApiError.utils');
const Db = require('./services/dataLayer');

const loginUser = async (req, res) => {
    try {

        const { email, password } = req.body;
        const db = new Db('user');

        const user = await db.findOne({ email });

        if (!user) {
            throw new ApiError(httpStatus.NOT_FOUND,
                `No user with email: ${email} was found`,
                "USER_NOT_FOUND"
            );
        }

        const expiryMoment = moment(user.loginExpiry, 'DD.MM.YYYY HH:mm');
        if (moment().isAfter(expiryMoment)) {
            throw new ApiError(httpStatus.UNAUTHORIZED,
                'Account Access Expired: Your login session has expired. Please contact your system administrator for account reactivation.',
                "ACCOUNT_EXPIRED"
            );
        }

        // const { passwordHash } = user;
        // const isValidPassword = await verifyPassword(password, passwordHash);

        // if (!isValidPassword) {
        //     throw new ApiError(httpStatus.UNAUTHORIZED,
        //         'Invalid password provided',
        //         "INVALID_PASSWORD"
        //     );
        // }

        // Update login count for users with userType 'user'
        if (user.userType === 'user') {
            await db.updateOne(
                { _id: user._id },
                { $inc: { loginCount: 1 } }
            );
        }

        const token = jwt.sign({ ...user }, "authenticateDtest");
        res.status(200).send({ ...user, token })
    } catch (error) {
        throw error;
    }
};

const addUser = async (req, res) => {
    try {
        const { email, userType } = req.body;
        const isAdmin = req.admin?.userType == 'admin'

        if (!isAdmin) {
            throw new ApiError(httpStatus.FORBIDDEN,
                'You are not authorized to perform this action!',
                "UNAUTHORIZED_ACTION"
            );
        }

        const db = new Db('user', req.admin);

        const user = await db.findOne({ email });

        if (user) {
            throw new ApiError(httpStatus.CONFLICT,
                `User with email: ${email} already exists`,
                "USER_ALREADY_EXISTS"
            );
        }

        const password = randomatic('a0', 8);
        const hashedPassword = await hashPassword(password);

        const userObj = {
            ...req.body,
            status: "enabled",
            passwordHash: hashedPassword
        };

        //handling in fe
        // if (userType === 'user') {
        //     _.assign(userObj, {
        //         loginExpiry: moment().add(31, 'days').endOf('day').format('DD.MM.YYYY HH:mm'),
        //         loginCount: 0
        //     })
        // }


        const newUser = await db.insertOne(userObj, req.admin);
        const name = req.body.firstName + " " + req.body.lastName;
        // Send email with password to the user
        await sendEmail({ email, password, name })

        const { _id, ...rest } = newUser;
        res.status(200).send({
            id: _id,
            ...rest,
            message: 'User created successfully and password sent to email'
        });
    } catch (error) {
        throw error;
    }
};

const getUsers = async (req, res) => {
    try {
        const isAdmin = req.admin?.userType == 'admin'
        if (!isAdmin) throw new ApiError(
            httpStatus.UNAUTHORIZED,
            'You are not authorized to perform this action!'
        )

        const db = new Db('user', req.admin);


        const users = await db.find({});
        res.status(200).json(users);
    } catch (error) {
        throw error;
    }
};

const updateUser = async (req, res) => {
    try {
        const isAdmin = req.admin?.userType == 'admin'
        if (!isAdmin) throw new ApiError(
            httpStatus.UNAUTHORIZED,
            'You are not authorized to perform this action!'
        )

        console.log(req.admin)
        const db = new Db('user', req.admin);

        const user = await db.findOne({ _id: new ObjectId(req.params.id) });
        const { loginExpiry } = user;
        const name = user.firstName + " " + user.lastName
        const { id } = req.params;
        const { status, resetPassword, daysToAdd, firstName, lastName, userType } = req.body;

        let updateData = {
            $set: {}
        };

        if (status) _.assign(updateData.$set, { status });

        if (resetPassword) {
            const password = randomatic('a0', 8);
            const hashedPassword = await hashPassword(password);
            _.assign(updateData.$set, { passwordHash: hashedPassword });

            // Send email with new password
            if (user) {
                await sendEmail({ email: user.email, password, name, reset: true });
            }
        }

        if (daysToAdd && loginExpiry) {
            const newExpiry = moment(loginExpiry, 'DD.MM.YYYY HH:mm')
                .add(daysToAdd, 'days')
                .format('DD.MM.YYYY HH:mm');
            _.assign(updateData.$set, { loginExpiry: newExpiry });
        }
        if (firstName) {
            _.assign(updateData.$set, { firstName });
        }
        if (lastName) {
            _.assign(updateData.$set, { lastName });
        }
        if (userType) {
            _.assign(updateData.$set, { userType });
        }

        const updatedResult = await db.updateOne(
            { _id: new ObjectId(id) },
            updateData
        );

        res.status(200).send(updatedResult);
    } catch (error) {
        throw error;

    }
};

const deleteUser = async (req, res) => {
    try {

        const isAdmin = req.admin?.userType == 'admin'
        if (!isAdmin) throw new ApiError(
            httpStatus.UNAUTHORIZED,
            'You are not authorized to perform this action!'
        )

        const db = new Db('user', req.admin);

        const { id } = req.params;

        const deletedResult = await db.deleteOne({ _id: new ObjectId(id) });

        const { deletedCount } = deletedResult;
        if (deletedCount !== 1) {
            return res.status(400).send("Could not delete user!");
        }

        res.status(200).json(`User with Id ${id} has been deleted successfully`);
    } catch (error) {
        throw error;

    }
};

const getUser = async (req, res) => {
    try {
        const db = new Db('user', req.admin);

        const user = await db.findOne({ _id: new ObjectId(req.params.id) });

        if (!user) throw new ApiError(httpStatus.NOT_FOUND, `User with ${req.params.id} not found`);

        const { _id, ...rest } = user;
        res.send({
            id: _id,
            ...rest,
        })
    } catch (error) {
        throw error;

    }
};

module.exports = {
    loginUser,
    addUser,
    getUsers,
    updateUser,
    deleteUser,
    getUser
}