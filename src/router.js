const router = require('express').Router();
const { decodeJwt } = require('./middleware/auth.middleware');
const {
    validateLogin,
    validateAddUser,
    validateUpdateUser,
    validatePrompt,
    validateCreateTest,
    validateGetPrompts,
    validateUpdateTest,
    validateDeleteTests,
    validateGetTests
} = require('./validation/customJoi');

const {
    loginUser,
    addUser,
    getUsers,
    updateUser,
    deleteUser,
    getUser,
} = require('./controller/user');

const { createPromt,
    getPrompts,
    createTest,
    updateTest,
    deleteTests,
    getTests,
    getTestStatistics,
    getUserTestHistory
} = require('./controller/tests');

// User routes with validation
router.post('/loginUser', validateLogin, loginUser);
router.post('/addUser', decodeJwt, validateAddUser, addUser);
router.get('/getUsers', decodeJwt, getUsers);
router.put('/updateUser/:id', decodeJwt, validateUpdateUser, updateUser);
router.delete('/deleteUser/:id', decodeJwt, deleteUser);
router.get('/getUser/:id', decodeJwt, getUser);

// Test routes with validation
router.post('/createPromt', decodeJwt, validatePrompt, createPromt);
router.post('/getPrompts', decodeJwt, validateGetPrompts, getPrompts);
router.post('/createTest', decodeJwt, validateCreateTest, createTest);
router.put('/updateTest', decodeJwt, validateUpdateTest, updateTest);
router.delete('/deleteTests', decodeJwt, validateDeleteTests, deleteTests);
router.post('/getTests', decodeJwt, validateGetTests, getTests);
router.get('/getUserTestHistory', decodeJwt, getUserTestHistory);
router.get('/getTestStatistics', decodeJwt, getTestStatistics);



module.exports = router;