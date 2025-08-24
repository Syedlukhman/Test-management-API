//tests

const { validateUser } = require('../validation/customJoi');
const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const { ObjectId } = require('mongodb');
const { createDbInstance, createCollectionInstance } = require('../config/index');
const moment = require('moment');
const _ = require('lodash');
const ApiError = require('../utils/ApiError.utils'); // Add this import

const dbinstance = async () => {
    const dbo = await createDbInstance();
    return dbo;
}

const createPromt = async (req, res) => {
    try {
        const dbo = await dbinstance();
        let coll = await dbo.collection("promts")

        const isAdmin = req.admin?.userType == 'admin'
        if (!isAdmin) {
            throw new ApiError(httpStatus.FORBIDDEN,
                'You are not authorized to perform this action!',
                "UNAUTHORIZED_ACTION"
            );
        }

        const promtObj = {
            ...req.body,
            cretedBy: {
                _id: req.admin.userId,
                name: req.admin.userName
            },
            createdAt: moment().format('DD.MM.YYYY HH:mm')
        }

        const addedPromt = await coll.insertOne(promtObj);
        if (!addedPromt.acknowledged) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR,
                "Cannot add prompt",
                "PROMPT_CREATION_ERROR"
            );
        }

        res.status(200).json({
            message: "Prompt added successfully",
            data: addedPromt
        });
    } catch (error) {
        throw error;
    }
};

const getPrompts = async (req, res) => {
    try {

        const filter = {};
        let promptIds = []
        if (req.body?.promptIds?.length > 0) {

            promptIds = _.map(req.body.promptIds, (p) => new ObjectId(p));
            console.log(promptIds)
            _.assign(filter, {
                _id: { $in: promptIds }
            })
        }

        const dbo = await dbinstance();
        const promtColl = await dbo.collection('promts');
        const promts = await promtColl.find(filter).toArray();
        _.map(promts, (p) => { p._id = new ObjectId(p._id) });

        if (req.body?.promptIds) {
            // To check if all promts exists or not.
            const existingPromtIds = promts.map(promt => promt._id.toString());
            const missingPromtIds = promptIds.filter(id => !existingPromtIds.includes(id.toString()));

            if (missingPromtIds.length > 0) {
                throw new ApiError(
                    httpStatus.BAD_REQUEST,
                    `Promts with the following IDs do not exist: ${missingPromtIds.join(', ')}`);
            }
        }

        res.status(200).json(promts);
    } catch (error) {
        throw (error);

    }
};

const createTest = async (req, res) => {
    try {
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');
        let { level, assignedTo, testItems } = req.body;

        // Validate required fields
        if (!level) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Level parameter is required');
        }

        // Check if user already has 2 tests in progress for the same level
        if (assignedTo) {
            const inProgressCount = await testColl.countDocuments({
                'assignedTo._id': new ObjectId(assignedTo.id),
                level: level,
                status: { $in: ['In Progress', 'Assigned'] }
            });

            if (inProgressCount >= 2) {
                throw new ApiError(httpStatus.BAD_REQUEST, `User already has 2 tests in progress for level ${level}. Please complete existing tests before assigning new ones.`);
            }
        }

        const testObj = {
            level: level, // A1, A2, B1, B2
            testType: "written",
            ...req.body,
            status: "In Progress",
            submittedAt: null,
            assessedBy: null,
            assessedAt: null,
            createdBy: {
                _id: new ObjectId(req.admin.userId),
                name: req.admin.userName
            },
            createdAt: moment().format('DD.MM.YYYY HH:mm'),
            assessment: {
                score: 0,
                maxScore: 100,
                grade: "",
                remarks: "",
                recommendations: ""
            }
        };

        if (assignedTo) {
            testObj.assignedTo = {
                _id: new ObjectId(assignedTo.id),
                name: assignedTo.name
            };
        }

        const { insertedId, acknowledged } = await testColl.insertOne(testObj);

        if (!acknowledged) {
            throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, "Cannot create test");
        }

        res.status(200).json({
            message: "Test created successfully",
            testId: new ObjectId(insertedId),
            test: testObj
        });

    } catch (error) {
        throw error;
    }
};

// const createTest = async (req, res) => {
//     try {
//         // const { tests, assignedTo, } = req.body;
//         // const {level, assignedTo}

//         if (!level) {
//             throw new ApiError(httpStatus.BAD_REQUEST,
//                 'Level parameter is required',
//                 "MISSING_LEVEL_PARAMETER"
//             );
//         }

//         const dbo = await dbinstance();
//         // const promtsColl = await dbo.collection("promts");

//         // const prompts = await promtsColl.find({ level: level }).toArray();

//         // if (prompts.length < 2) {
//         //     throw new ApiError(httpStatus.NOT_FOUND,
//         //         `Not enough prompts available for level ${level}. Need at least 2 prompts.`,
//         //         "INSUFFICIENT_PROMPTS"
//         //     );
//         // }

//         // // Shuffles the prompts array and get first 2
//         // const shuffledPrompts = _.shuffle(prompts);
//         // const selectedPrompts = shuffledPrompts.slice(0, 2);


//         // // Extract only the IDs
//         // const promptIds = selectedPrompts.map(prompt => new ObjectId(prompt._id));
//         const testObj = {
//             level: level,
//             testType: "written",
//             status: "In Progress",
//             submittedAt: null,
//             assessedBy: null,
//             assessedAt: null,
//             createdBy: {
//                 _id: new ObjectId(req.admin.userId),
//                 name: req.admin.userName
//             },
//             createdAt: moment().format('DD.MM.YYYY HH:mm'),
//             assessment: {
//                 score: 0,
//                 maxScore: 100,
//                 grade: "",
//                 remarks: "",
//                 recommendations: ""
//             }
//         }
//         if (assignedTo) {
//             _.assign(testObj, {
//                 assignedTo: {
//                     _id: new ObjectId(assignedTo.id),
//                     name: assignedTo.name
//                 },
//             })
//         }

//         const testColl = dbo.collection('tests');
//         const { insertedId, acknowledged } = await testColl.insertOne(testObj);
//         if (!acknowledged) throw new ApiError("Cannot add test")
//         res.json({
//             level: level,
//             promptIds: promptIds,
//             testId: new ObjectId(insertedId),
//         });

//     } catch (error) {
//         throw error;

//     }
// };

const updateTest = async (req, res) => {
    try {
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');
        const { status, _id, assessment, content, assignedTo } = req.body;
        const test = await testColl.findOne({ _id: new ObjectId(_id) });
        console.log(test)
        if (!test) {
            throw new ApiError(httpStatus.NOT_FOUND, "Test not found!!");
        }

        const updateObj = {
            $set: {}
        }

        if (status) {
            // if (status == 'In Progress') {
            //     if (test.status !== 'In "review')
            //         throw new ApiError('Test status can only be changed to In Progress from Assigned status');
            //     // No additional fields needed for starting a test
            // }

            if (status == 'In Review') {
                console.log(req.admin.userType)
                if (test.status !== 'In Progress')
                    throw new ApiError(httpStatus.BAD_REQUEST, 'Test status cannot be changed to In Review');
                console.log(content.length)
                if (content.length > 1800)
                    throw new ApiError(httpStatus.BAD_REQUEST, "Content letter is greater than 1800 characters");

                _.assign(updateObj.$set, { content, submittedAt: moment().format('DD.MM.YYYY HH:mm') });
            }

            if (status == "Assessed") {
                if (test.status !== 'In Review' || req.admin.userType !== 'admin') {
                    const errorMsg = test.status !== 'In Review'
                        ? 'Test has been not submitted or already assessed'
                        : 'You are not authorized to access this test';
                    throw new ApiError(httpStatus.BAD_REQUEST, errorMsg);
                }
                _.assign(updateObj.$set, {
                    assessedBy: {
                        _id: new ObjectId(req.admin.userId),
                        name: req.admin.userName
                    },
                    assessedAt: moment().format('DD.MM.YYYY HH:mm'),
                    assessment
                });

            }
            _.assign(updateObj.$set, { status });
        }
        if (assignedTo) {
            const alreadyAssigned = await testColl.find({ 'assignedTo._id': new ObjectId(assignedTo.id), status: "In Progress" }).toArray();
            console.log(alreadyAssigned)
            if (alreadyAssigned.length >= 2) {
                throw new ApiError(httpStatus.BAD_REQUEST, "Already two tests are assigned to this user!");
            }
            _.assign(updateObj.$set, {
                assignedTo: {
                    _id: new ObjectId(assignedTo.id),
                    name: assignedTo.name
                },
                assignedAt: moment().format('DD.MM.YYYY HH:mm'),
            })
        }

        const updateTest = await testColl.findOneAndUpdate({ _id: new ObjectId(_id) },
            updateObj,
            {
                upsert: false,
                returnDocument: 'after',
            });

        res.send(updateTest);
    } catch (error) {
        throw error;

    }

};

const deleteTests = async (req, res) => {
    try {

        let { testIds } = req.body;
        const objectIds = testIds.map(id => new ObjectId(id));

        if (req.admin.userType !== "admin") throw new ApiError(httpStatus.UNAUTHORISED, "You are not authorized to perform this action");
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');

        // Check if all tests exist
        const existingTests = await testColl.find({ _id: { $in: objectIds } }).toArray();
        const existingIds = existingTests.map(test => test._id.toString());

        // Find missing test IDs
        const missingIds = testIds.filter(id => !existingIds.includes(id));

        if (missingIds.length > 0) {
            throw new ApiError(httpStatus.NOT_FOUND, `Tests with the following IDs do not exist: ${missingIds.join(', ')}`);
        }


        const deletedTests = await testColl.deleteMany({ _id: { $in: objectIds } });
        if (deletedTests.deletedCount !== objectIds.length) throw new ApiError("Tests cannot be deleted")
        res.status(200).send("Tests deleted successfully")
    } catch (error) {
        throw error;

    }
};

const getTests = async (req, res) => {
    try {
        console.log("BE tests")
        let filter = {}
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');
        const { userIds, status, sortBy = 'createdAt', sortType = -1 } = req.body;
        if (userIds?.length > 0) {
            const objectIds = userIds.map(id => new ObjectId(id));
            _.assign(filter, { 'assignedTo._id': { $in: objectIds } })
        }
        if (status) {
            _.assign(filter, { status })
        }
        let sort = { [sortBy]: sortType }
        const tests = await testColl.aggregate([{ $match: filter }, { $sort: sort }]).toArray();

        res.status(200).json(tests);

    } catch (error) {
        throw error;

    }
}

//User-specific test history with assessment details
const getUserTestHistory = async (req, res) => {
    try {
        const userId = req.admin.userId;
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');

        const userTests = await testColl.aggregate([
            { $match: { 'assignedTo._id': new ObjectId(userId) } },
            { $sort: { createdAt: -1 } },
            {
                $project: {
                    level: 1,
                    type: 1,
                    title: 1,
                    instructions: 1,
                    status: 1,
                    createdAt: 1,
                    assignedAt: 1,
                    submittedAt: 1,
                    assessedAt: 1,
                    assessedBy: 1,
                    createdBy: 1,
                    assessment: 1
                }
            }
        ]).toArray();

        res.status(200).json(userTests);
    } catch (error) {
        throw error;

    }
};

//Test statistics and progress overview
const getTestStatistics = async (req, res) => {
    try {
        const dbo = await dbinstance();
        const testColl = await dbo.collection('tests');

        const stats = await testColl.aggregate([
            {
                $group: {
                    _id: {
                        userId: '$assignedTo._id',
                        level: '$level',
                        status: '$status'
                    },
                    count: { $sum: 1 },
                    avgScore: { $avg: '$assessment.score' }
                }
            },
            {
                $group: {
                    _id: '$_id.level',
                    statusBreakdown: {
                        $push: {
                            userId: '$_id.userId',
                            status: '$_id.status',
                            level: '$_id.status',
                            count: '$count',
                            avgScore: '$avgScore'
                        }
                    },
                    totalTests: { $sum: '$count' }
                }
            }
        ]).toArray();

        res.status(200).json(stats);
    } catch (error) {
        throw error;

    }
};

module.exports = {
    createPromt,
    getPrompts,
    createTest,
    updateTest,
    deleteTests,
    getTests,
    getUserTestHistory,
    getTestStatistics
}


