// User dashboard component for displaying test results and progress analytics
import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { LineChart, DoughnutChart } from '../charts';
import { NotificationModal } from '../common';
import { useNotification } from '../../hooks';
import { CSS_CLASSES, NOTIFICATION_TYPES } from '../../constants';
import moment from 'moment';
import '@fortawesome/fontawesome-free/css/all.min.css';

// User dashboard component with test results and progress tracking
const UserDashboard = ({ user }) => {
    // Tab navigation state
    const [activeTab, setActiveTab] = useState("tests");
    
    // Data state management
    const [testResults, setTestResults] = useState([]);
    const [userProgress, setUserProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // Notification system for user feedback
    const { showSuccess, showError, hideNotification, showNotificationModal, notificationTitle, notificationMessage, notificationType } = useNotification();





    // Initialize data loading on component mount
    useEffect(() => {
        loadTestResults();
        loadUserProgress();
    }, []);

    // Load user's test results from API
    const loadTestResults = async () => {
        try {
            const results = await apiService.getTestResults();
            setTestResults(results);
        } catch (error) {
            console.error("Error loading test results:", error);
            showError(error.message || "Failed to load test results. Please refresh the page.", "Load Test Results Error");
        } finally {
            setLoading(false);
        }
    };

    // Load user's progress analytics from API
    const loadUserProgress = async () => {
        try {
            const progress = await apiService.getAnalytics();
            setUserProgress(progress);
        } catch (error) {
            console.error("Error loading user progress:", error);
            showError(error.message || "Failed to load user progress. Please refresh the page.", "Load User Progress Error");
        }
    };

    // Utility function to get color styling based on test status
    const getStatusColor = (status) => {
        switch (status) {
            case 'Assessed':
                return 'bg-green-100 text-green-800';
            case 'In Review':
                return 'bg-blue-100 text-blue-800';
            case 'In Progress':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    // Utility function to format date strings using moment.js
    const formatDate = (dateString) => {
        if (!dateString) return 'Not available';
        return moment(dateString, 'DD.MM.YYYY HH:mm').format('DD.MM.YYYY HH:mm');
    };

    // Component to display user's test history and results
    const TestResultsTab = () => (
        <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-800">
                My Test History
            </h3>
            {loading ? (
                <div className="text-center py-8">Loading...</div>
            ) : testResults.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    No test history found
                </div>
            ) : (
                <div className="grid gap-6">
                    {/* Map through test results and display each test as a card */}
                    {testResults.map((test) => (
                        <div
                            key={test._id}
                            className="bg-white p-6 rounded-lg shadow-md border border-gray-200"
                        >
                            {/* Header Section - Test level and type */}
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center space-x-3">
                                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                                        {test.level}
                                    </span>
                                    <span className="text-gray-600 font-medium">{test.type || 'Written'}</span>
                                </div>
                            </div>

                            {/* Test Title */}
                            {test.title && (
                                <div className="mb-4">
                                    <h4 className="text-lg font-semibold text-gray-800 mb-2">
                                        {test.title}
                                    </h4>
                                </div>
                            )}

                            {/* Test Instructions */}
                            {test.instructions && (
                                <div className="mb-4">
                                    <h5 className="font-medium text-gray-700 mb-2">Instructions:</h5>
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                        <p className="text-gray-700 text-sm">
                                            {test.instructions}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center space-x-3">
                                </div>
                                <div className="text-right">
                                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(test.status)}`}>
                                        {test.status}
                                    </div>
                                </div>
                            </div>

                            {/* Timeline Section - Shows test progression dates */}
                            <div className="grid md:grid-cols-3 gap-4 mb-4">
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                    <div className="text-sm text-gray-600 mb-1">Assigned</div>
                                    <div className="text-sm font-medium">{formatDate(test.assignedAt || test.createdAt)}</div>
                                    {test.createdBy && (
                                        <div className="text-xs text-gray-500 mt-1">by {test.createdBy.name}</div>
                                    )}
                                </div>
                                {test.submittedAt && (
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                        <div className="text-sm text-gray-600 mb-1">Submitted</div>
                                        <div className="text-sm font-medium">{formatDate(test.submittedAt)}</div>
                                    </div>
                                )}
                                {test.assessedAt && (
                                    <div className="text-center p-3 bg-green-50 rounded-lg">
                                        <div className="text-sm text-gray-600 mb-1">Assessed</div>
                                        <div className="text-sm font-medium">{formatDate(test.assessedAt)}</div>
                                        {test.assessedBy && (
                                            <div className="text-xs text-gray-500 mt-1">by {test.assessedBy.name}</div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Assessment Results Section - Shows scores and feedback for assessed tests */}
                            {test.status === 'Assessed' && test.assessment && (
                                <div className="border-t pt-4">
                                    <h4 className="font-semibold text-gray-800 mb-3">Assessment Results</h4>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Score:</span>
                                                <span className="font-bold text-2xl text-blue-600">
                                                    {test.assessment.score || 0}/{test.assessment.maxScore || 100}
                                                </span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600">Percentage:</span>
                                                <span className="font-bold text-lg text-green-600">
                                                    {test.assessment.maxScore ?
                                                        Math.round((test.assessment.score / test.assessment.maxScore) * 100) : 0}%
                                                </span>
                                            </div>
                                            {test.assessment.grade && (
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Grade:</span>
                                                    <span className="font-semibold text-purple-600">{test.assessment.grade}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="space-y-2">
                                            {test.assessment.remarks && (
                                                <div>
                                                    <span className="text-gray-600 font-medium">Remarks:</span>
                                                    <p className="text-sm text-gray-700 mt-1 p-2 bg-gray-50 rounded">
                                                        {test.assessment.remarks}
                                                    </p>
                                                </div>
                                            )}
                                            {test.assessment.recommendations && (
                                                <div>
                                                    <span className="text-gray-600 font-medium">Recommendations:</span>
                                                    <p className="text-sm text-gray-700 mt-1 p-2 bg-blue-50 rounded">
                                                        {test.assessment.recommendations}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Status-specific Information - Shows different messages based on test status */}
                            {test.status === 'In Progress' && (
                                <div className="border-t pt-4">
                                    <div className="bg-yellow-50 p-3 rounded-lg">
                                        <p className="text-sm text-yellow-800">
                                            <i className="fas fa-clock mr-2"></i>
                                            This test is currently in progress. You can continue working on it.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {test.status === 'In Review' && (
                                <div className="border-t pt-4">
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                        <p className="text-sm text-blue-800">
                                            <i className="fas fa-eye mr-2"></i>
                                            Your test has been submitted and is currently under review.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {test.status === 'Assigned' && (
                                <div className="border-t pt-4">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-sm text-gray-700">
                                            <i className="fas fa-tasks mr-2"></i>
                                            This test has been assigned to you. Click "New Test" tab to start.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    // Component for managing new tests - allows users to start and submit tests
    const NewTestTab = () => {
        // State for different test categories and form management
        const [assignedTests, setAssignedTests] = useState([]);
        const [inProgressTests, setInProgressTests] = useState([]);
        const [selectedTest, setSelectedTest] = useState(null);
        const [answer, setAnswer] = useState("");
        const [submitting, setSubmitting] = useState(false);
        const [loading, setLoading] = useState(true);
        const [inReviewTests, setInReviewTests] = useState([]);

        // Function to load and categorize tests by their status
        const loadAssignedTests = async () => {
            try {
                const results = await apiService.getTestResults();
                const assigned = results.filter(test => test.status === 'Assigned');
                const inProgress = results.filter(test => test.status === 'In Progress');
                const inReview = results.filter(test => test.status === 'In Review');

                setAssignedTests(assigned);
                setInProgressTests(inProgress);
                setInReviewTests(inReview);

            } catch (error) {
                console.error("Error loading assigned tests:", error);
                showError(error.message || "Failed to load assigned tests. Please refresh the page.", "Load Assigned Tests Error");
            } finally {
                setLoading(false);
            }
        };

        useEffect(() => {
            loadAssignedTests();
        }, []);

        const startTest = async (test) => {
            try {
                await apiService.updateTest({
                    _id: test._id,
                    status: 'In Progress'
                });
                setSelectedTest(test);
                loadAssignedTests(); // Refresh the lists
                loadTestResults(); // Refresh main test results
            } catch (error) {
                showError(error.message || "Error starting test. Please try again.", "Start Test Error");
                console.error(error);
            }
        };

        // Function to handle test submission
        const handleSubmit = async (e) => {
            e.preventDefault();
            setSubmitting(true);

            try {
                await apiService.updateTest({
                    _id: selectedTest._id,
                    status: 'In Review',
                    content: answer
                });
                showSuccess("Test submitted successfully!", "Test Submitted");
                setAnswer("");
                setSelectedTest(null);
                loadAssignedTests(); // Refresh the lists
                loadTestResults(); // Refresh main test results
                loadUserProgress(); // Refresh progress analytics
            } catch (error) {
                showError(error.message || "Error submitting test. Please try again.", "Submit Test Error");
                console.error(error);
            } finally {
                setSubmitting(false);
            }
        };

        // Function to continue working on an in-progress test
        const continueTest = (test) => {
            setSelectedTest(test);
            setAnswer(test.content || "");
        };

        // Helper function to count in-progress tests by level
        const getInProgressCountByLevel = (level) => {
            return inProgressTests.filter(test => test.level === level).length;
        };

        // Function to check if user can start a new test (max 2 per level)
        const canStartNewTest = (level) => {
            return getInProgressCountByLevel(level) < 2;
        };

        // Render test-taking interface when a test is selected
        if (selectedTest) {
            return (
                <div className="space-y-6">
                    {/* Test header with back button */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-gray-800">
                            Taking Test: {selectedTest.level} - {selectedTest.type || 'Written'}
                        </h3>
                        <button
                            onClick={() => setSelectedTest(null)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            <i className="fas fa-times"></i> Back to Tests
                        </button>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        {selectedTest.title && (
                            <div className="mb-6">
                                <h4 className="font-semibold text-gray-800 mb-2">
                                    {selectedTest.title}
                                </h4>
                            </div>
                        )}

                        {selectedTest.instructions && (
                            <div className="mb-6">
                                <h4 className="font-semibold text-gray-800 mb-2">
                                    Instructions
                                </h4>
                                <div className="bg-blue-50 p-4 rounded-lg">
                                    <p className="text-gray-700">
                                        {selectedTest.instructions}
                                    </p>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Your Answer ({answer.length}/1800 characters)
                                </label>
                                <textarea
                                    value={answer}
                                    onChange={(e) => setAnswer(e.target.value)}
                                    maxLength={1800}
                                    rows={12}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Write your answer here..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={submitting || answer.length === 0}
                                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {submitting ? "Submitting..." : "Submit Test"}
                            </button>
                        </form>
                    </div>
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <h3 className="text-xl font-semibold text-gray-800">
                    My Tests
                </h3>

                {loading ? (
                    <div className="text-center py-8">Loading tests...</div>
                ) : (
                    <>
                        {/* In Progress Tests */}
                        {inProgressTests.length > 0 && (
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-700">
                                    <i className="fas fa-clock text-yellow-500 mr-2"></i>
                                    Tests in Progress ({inProgressTests.length})
                                </h4>
                                <div className="grid gap-4">
                                    {inProgressTests.map((test) => (
                                        <div key={test._id} className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-400">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-sm font-medium">
                                                            {test.level}
                                                        </span>
                                                        <span className="text-gray-600">{test.type || 'Written'}</span>
                                                    </div>
                                                    {test.title && (
                                                        <h5 className="font-medium text-gray-800 mb-1">{test.title}</h5>
                                                    )}
                                                    {test.instructions && (
                                                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                            {test.instructions}
                                                        </p>
                                                    )}
                                                    <p className="text-sm text-gray-600">
                                                        Started: {test.assignedAt || test.createdAt}
                                                    </p>
                                                    {test.createdBy && (
                                                        <p className="text-sm text-gray-500">
                                                            Created by: {test.createdBy.name}
                                                        </p>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={() => continueTest(test)}
                                                    className="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                                                >
                                                    <i className="fas fa-play mr-2"></i>
                                                    Continue
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Assigned Tests */}
                        {assignedTests.length > 0 && (
                            <div className="space-y-4">
                                <h4 className="text-lg font-semibold text-gray-700">
                                    <i className="fas fa-tasks text-blue-500 mr-2"></i>
                                    Assigned Tests ({assignedTests.length})
                                </h4>
                                <div className="grid gap-4">
                                    {assignedTests.map((test) => {
                                        const canStart = canStartNewTest(test.level);
                                        const inProgressCount = getInProgressCountByLevel(test.level);

                                        return (
                                            <div key={test._id} className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-400">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-2 mb-2">
                                                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
                                                                {test.level}
                                                            </span>
                                                            <span className="text-gray-600">{test.type || 'Written'}</span>
                                                        </div>
                                                        {test.title && (
                                                            <h5 className="font-medium text-gray-800 mb-1">{test.title}</h5>
                                                        )}
                                                        {test.instructions && (
                                                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                                                                {test.instructions}
                                                            </p>
                                                        )}
                                                        <p className="text-sm text-gray-600 mb-2">
                                                            Assigned: {test.assignedAt || test.createdAt}
                                                        </p>
                                                        {test.createdBy && (
                                                            <p className="text-sm text-gray-500">
                                                                Created by: {test.createdBy.name}
                                                            </p>
                                                        )}
                                                        {!canStart && (
                                                            <div className="mt-2 p-2 bg-orange-50 rounded-lg">
                                                                <p className="text-sm text-orange-700">
                                                                    <i className="fas fa-exclamation-triangle mr-1"></i>
                                                                    You have {inProgressCount}/2 tests in progress for {test.level}. Complete them first.
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => startTest(test)}
                                                        disabled={!canStart}
                                                        className={`px-4 py-2 rounded-md focus:outline-none focus:ring-2 ${canStart
                                                            ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
                                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                            }`}
                                                    >
                                                        <i className="fas fa-play mr-2"></i>
                                                        Start Test
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* No Tests Available */}
                        {assignedTests.length === 0 && inProgressTests.length === 0 && (
                            <div className="text-center py-12">
                                <div className="text-gray-400 mb-4">
                                    <i className="fas fa-clipboard-list text-6xl"></i>
                                </div>
                                <h4 className="text-lg font-medium text-gray-600 mb-2">
                                    No Tests Available
                                </h4>
                                <p className="text-gray-500">
                                    You don't have any assigned tests at the moment.
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        );
    };

    const ProgressTab = () => {
        const [userAnalytics, setUserAnalytics] = useState(null);

        useEffect(() => {
            if (userProgress && userProgress.length > 0) {
                calculateUserAnalytics();
            } else if (userProgress !== null) {
                // If userProgress is an empty array or has no data, set empty analytics
                setUserAnalytics({
                    user,
                    totalAssigned: 0,
                    levelBreakdown: ['A1', 'A2', 'B1', 'B2'].map(level => ({
                        level,
                        total: 0,
                        assessed: 0,
                        inProgress: 0,
                        inReview: 0,
                        progressPercentage: 0,
                        averageScore: 0
                    })),
                    overallStats: {
                        totalInReview: 0,
                        totalInProgress: 0,
                        overallAverage: 0
                    }
                });
            }
        }, [userProgress]);

        const calculateUserAnalytics = () => {
            const levels = ['A1', 'A2', 'B1', 'B2'];
            let totalAssigned = 0;
            let totalInReview = 0;
            let totalInProgress = 0;
            let overallScoreSum = 0;
            let overallScoreCount = 0;

            const levelBreakdown = levels.map(level => {
                // Find the level data in userProgress
                const levelData = userProgress.find(item => item._id === level);

                if (!levelData) {
                    return {
                        level,
                        total: 0,
                        assessed: 0,
                        inProgress: 0,
                        inReview: 0,
                        progressPercentage: 0,
                        averageScore: 0
                    };
                }

                // Process status breakdown for this level
                let assessed = 0, inProgress = 0, inReview = 0;
                let levelScoreSum = 0, levelScoreCount = 0;

                if (levelData.statusBreakdown && Array.isArray(levelData.statusBreakdown)) {
                    levelData.statusBreakdown.forEach(statusItem => {
                        // Filter for current user only
                        if (statusItem.userId && user.id && statusItem.userId.toString() === user.id.toString()) {
                            switch (statusItem.status) {
                                case 'Assessed':
                                    assessed += statusItem.count;
                                    if (statusItem.avgScore) {
                                        levelScoreSum += statusItem.avgScore * statusItem.count;
                                        levelScoreCount += statusItem.count;
                                    }
                                    break;
                                case 'In Progress':
                                    inProgress += statusItem.count;
                                    break;
                                case 'In Review':
                                    inReview += statusItem.count;
                                    break;
                            }
                        }
                    });
                }

                const total = assessed + inProgress + inReview;
                const progressPercentage = total > 0 ? Math.round((assessed / total) * 100) : 0;
                const averageScore = levelScoreCount > 0 ? Math.round(levelScoreSum / levelScoreCount) : 0;

                // Add to overall totals
                totalAssigned += total;
                totalInReview += inReview;
                totalInProgress += inProgress;
                overallScoreSum += levelScoreSum;
                overallScoreCount += levelScoreCount;

                return {
                    level,
                    total,
                    assessed,
                    inProgress,
                    inReview,
                    progressPercentage,
                    averageScore
                };
            });

            const analyticsResult = {
                user,
                totalAssigned,
                levelBreakdown,
                overallStats: {
                    totalInReview,
                    totalInProgress,
                    overallAverage: overallScoreCount > 0 ? Math.round(overallScoreSum / overallScoreCount) : 0
                }
            };

            setUserAnalytics(analyticsResult);
        };

        return (
            <div className="space-y-8">
                {/* Header Section */}
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold mb-2">
                                <i className="fas fa-chart-line mr-3"></i>
                                Your Progress Analytics
                            </h3>
                            <p className="text-blue-100 text-sm">
                                Track your progress across all test levels and performance metrics
                            </p>
                        </div>
                        <div className="hidden md:flex items-center space-x-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold">{userAnalytics?.totalAssigned || 0}</div>
                                <div className="text-xs text-blue-100">Total Tests</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold">
                                    {userAnalytics?.levelBreakdown?.reduce((sum, level) => sum + level.assessed, 0) || 0}
                                </div>
                                <div className="text-xs text-blue-100">Completed</div>
                            </div>
                        </div>
                    </div>
                </div>

                {!userAnalytics ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="text-center">
                            {userProgress === null ? (
                                <>
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                    <p className="text-gray-600">Loading your analytics...</p>
                                </>
                            ) : (
                                <>
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <i className="fas fa-chart-bar text-gray-400 text-2xl"></i>
                                    </div>
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Analytics Data</h3>
                                    <p className="text-gray-600">You haven't taken any tests yet. Start with a new test to see your progress analytics.</p>
                                </>
                            )}
                        </div>
                    </div>
                ) : userAnalytics.totalAssigned === 0 ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="text-center">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <i className="fas fa-chart-bar text-gray-400 text-2xl"></i>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No Tests Assigned</h3>
                            <p className="text-gray-600">You don't have any tests assigned yet. Contact your administrator or check back later.</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {/* User Summary Card */}
                        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <i className="fas fa-user text-blue-600 text-xl"></i>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">
                                            {user.firstName} {user.lastName}
                                        </h3>
                                        <p className="text-gray-600">{user.email}</p>
                                    </div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-blue-600">{userAnalytics.totalAssigned}</div>
                                    <div className="text-sm text-gray-600">Total Tests Assigned</div>
                                </div>
                            </div>
                        </div>

                        {/* Level Progress Cards */}
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {userAnalytics.levelBreakdown.map((levelData) => (
                                <div key={levelData.level} className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                                    <div className="flex items-center justify-between mb-4">
                                        <h4 className="text-lg font-bold text-gray-800">{levelData.level}</h4>
                                        <div className="text-2xl font-bold text-blue-600">{levelData.total}</div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                                            <span>Progress</span>
                                            <span>{levelData.progressPercentage}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-1000 ease-out"
                                                style={{ width: `${levelData.progressPercentage}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    {/* Status Breakdown */}
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-green-600"><i className="fas fa-check-circle mr-1"></i>Completed</span>
                                            <span className="font-semibold">{levelData.assessed}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-orange-600"><i className="fas fa-clock mr-1"></i>In Review</span>
                                            <span className="font-semibold">{levelData.inReview}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-blue-600"><i className="fas fa-edit mr-1"></i>In Progress</span>
                                            <span className="font-semibold">{levelData.inProgress}</span>
                                        </div>
                                        {levelData.averageScore > 0 && (
                                            <div className="flex justify-between pt-2 border-t border-gray-200">
                                                <span className="text-purple-600"><i className="fas fa-chart-bar mr-1"></i>Avg Score</span>
                                                <span className="font-semibold">{levelData.averageScore}%</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Overall Progress Summary */}
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-gray-200">
                            <h4 className="text-lg font-semibold text-gray-800 mb-4">
                                <i className="fas fa-chart-pie mr-2 text-blue-600"></i>
                                Overall Progress Summary
                            </h4>
                            <div className="grid md:grid-cols-4 gap-6">
                                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                    <div className="text-2xl font-bold text-green-600 mb-2">
                                        {userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.assessed, 0)}
                                    </div>
                                    <div className="text-sm text-gray-600">Tests Completed</div>
                                </div>
                                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                    <div className="text-2xl font-bold text-orange-600 mb-2">
                                        {userAnalytics.overallStats.totalInReview}
                                    </div>
                                    <div className="text-sm text-gray-600">Awaiting Review</div>
                                </div>
                                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                    <div className="text-2xl font-bold text-blue-600 mb-2">
                                        {userAnalytics.overallStats.totalInProgress}
                                    </div>
                                    <div className="text-sm text-gray-600">In Progress</div>
                                </div>
                                <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                    <div className="text-2xl font-bold text-purple-600 mb-2">
                                        {userAnalytics.overallStats.overallAverage}%
                                    </div>
                                    <div className="text-sm text-gray-600">Overall Average</div>
                                </div>
                            </div>
                        </div>

                        {/* Charts Section */}
                        {userAnalytics && (
                            <div className="grid lg:grid-cols-2 gap-6">
                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <DoughnutChart
                                        data={{
                                            labels: userAnalytics.levelBreakdown.map(level => level.level),
                                            datasets: [{
                                                data: userAnalytics.levelBreakdown.map(level => level.total),
                                                backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444']
                                            }]
                                        }}
                                        title="Tests by Level Distribution"
                                        height={300}
                                    />
                                </div>

                                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                                    <DoughnutChart
                                        data={{
                                            labels: ['Completed', 'In Review', 'In Progress'],
                                            datasets: [{
                                                data: [
                                                    userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.assessed, 0),
                                                    userAnalytics.overallStats.totalInReview,
                                                    userAnalytics.overallStats.totalInProgress
                                                ],
                                                backgroundColor: ['#10B981', '#F59E0B', '#3B82F6']
                                            }]
                                        }}
                                        title="Test Status Distribution"
                                        height={300}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // Main dashboard render with tab navigation
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Tab Navigation */}
            <div className="mb-8">
                <nav className="flex space-x-8">
                    {/* Test Results tab - Shows completed and historical tests */}
                    <button
                        onClick={() => setActiveTab("tests")}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === "tests"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        Test Results
                    </button>
                    {/* New Test tab - Allows starting and taking tests */}
                    <button
                        onClick={() => setActiveTab("new-test")}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === "new-test"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        New Test
                    </button>
                    {/* Progress Analytics tab - Shows user performance analytics */}
                    <button
                        onClick={() => setActiveTab("progress")}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === "progress"
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        Progress Analytics
                    </button>
                </nav>
            </div>

            {/* Conditional rendering of tab content based on active tab */}
            {activeTab === "tests" && <TestResultsTab />}
            {activeTab === "new-test" && <NewTestTab />}
            {activeTab === "progress" && <ProgressTab />}

            {/* Notification Modal for displaying success/error messages */}
            <NotificationModal
                show={showNotificationModal}
                title={notificationTitle}
                message={notificationMessage}
                type={notificationType}
                onClose={hideNotification}
            />
        </div>
    );
};

// Export UserDashboard component as default export
export default UserDashboard;