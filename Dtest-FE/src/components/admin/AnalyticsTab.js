// React imports for component functionality
import React, { useState, useEffect } from 'react';

/**
 * AnalyticsTab component for admin analytics and reporting
 * Displays user-specific analytics, test performance metrics, and progress tracking
 * @param {Array} users - Array of user objects
 * @param {Array} analytics - Array of analytics data grouped by levels
 * @param {Array} tests - Array of test objects
 */
const AnalyticsTab = ({ users = [], analytics = [], tests = [] }) => {
    // State for selected user and calculated analytics
    const [selectedUserId, setSelectedUserId] = useState('');
    const [userAnalytics, setUserAnalytics] = useState(null);

    // Set default user when users are loaded (select first user)
    useEffect(() => {
        if (users.length > 0 && !selectedUserId) {
            setSelectedUserId(users[0]._id);
        }
    }, [users]);

    // Recalculate user-specific analytics when user selection or analytics data changes
    useEffect(() => {
        if (selectedUserId) {
            if (analytics && analytics.length > 0) {
                calculateUserAnalytics();
            } else {
                // Handle empty analytics case
                const selectedUser = users.find(u => u._id === selectedUserId);
                if (selectedUser) {
                    setUserAnalytics({
                        user: selectedUser,
                        totalAssigned: 0,
                        levelBreakdown: ['A1', 'A2', 'B1', 'B2'].map(level => ({
                            level,
                            total: 0,
                            assessed: 0,
                            inProgress: 0,
                            inReview: 0,
                            progressPercentage: 0,
                            averageScore: 0
                        }))
                    });
                }
            }
        }
    }, [selectedUserId, analytics, users]);

    // Function to calculate comprehensive analytics for the selected user
    const calculateUserAnalytics = () => {
        const selectedUser = users.find(u => u._id === selectedUserId);
        if (!selectedUser || !analytics) return;

        // Define all test levels for comprehensive analysis
        const levels = ['A1', 'A2', 'B1', 'B2'];
        let totalAssigned = 0;

        // Calculate analytics for each level
        const levelBreakdown = levels.map(level => {
            // Find analytics data for this specific level
            const levelData = analytics.find(item => item._id === level);
            if (!levelData) {
                // Return empty analytics if no data found for this level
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

            // Filter status breakdown data for the selected user only
            const userStatusData = levelData.statusBreakdown.filter(item =>
                item.userId && item.userId.toString() === selectedUserId.toString()
            );

            // Initialize counters for different test statuses
            let assessed = 0, inProgress = 0, inReview = 0;
            let totalScores = 0, scoreCount = 0;

            // Process each status item to calculate metrics
            userStatusData.forEach(statusItem => {
                const count = statusItem.count || 0;
                switch (statusItem.status) {
                    case 'Assessed':
                        assessed = count;
                        // Calculate weighted average score
                        if (statusItem.avgScore) {
                            totalScores += statusItem.avgScore * count;
                            scoreCount += count;
                        }
                        break;
                    case 'In Progress':
                        inProgress = count;
                        break;
                    case 'In Review':
                        inReview = count;
                        break;
                }
            });

            // Calculate totals and percentages
            const total = assessed + inProgress + inReview;
            totalAssigned += total;

            const progressPercentage = total > 0 ? Math.round((assessed / total) * 100) : 0;
            const averageScore = scoreCount > 0 ? Math.round(totalScores / scoreCount) : 0;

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

        // Compile final analytics result
        const analyticsResult = {
            user: selectedUser,
            totalAssigned,
            levelBreakdown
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
                            User Progress Analytics
                        </h3>
                        <p className="text-blue-100 text-sm">
                            Track individual user progress across all test levels
                        </p>
                    </div>
                    <div className="hidden md:flex items-center space-x-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold">{users.length}</div>
                            <div className="text-xs text-blue-100">Total Users</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold">{tests.length}</div>
                            <div className="text-xs text-blue-100">Total Tests</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* User Selection Dropdown */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-800 flex items-center">
                        <i className="fas fa-user-graduate mr-2 text-blue-600"></i>
                        Select User for Analysis
                    </h4>
                </div>
                <div className="max-w-md">
                    <select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700"
                    >
                        <option value="">Select a user...</option>
                        {users.map(user => (
                            <option key={user._id} value={user._id}>
                                {user.firstName} {user.lastName} ({user.email})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {!userAnalytics ? (
                <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading user analytics...</p>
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
                                    <h3 className="text-xl font-bold text-gray-800">{userAnalytics.user.displayName}</h3>
                                    <p className="text-gray-600">{userAnalytics.user.email}</p>
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600">{userAnalytics.totalAssigned}</div>
                                <div className="text-sm text-gray-600">Total Tests</div>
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
                                        <span className="text-green-600"><i className="fas fa-check-circle mr-1"></i>Assessed</span>
                                        <span className="font-semibold">{levelData.assessed}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-orange-600"><i className="fas fa-hourglass-half mr-1"></i>In Review</span>
                                        <span className="font-semibold">{levelData.inReview}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-blue-600"><i className="fas fa-play-circle mr-1"></i>In Progress</span>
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
                        <h4 className="text-lg font-semibold text-gray-800 mb-4">Overall Progress Summary</h4>
                        <div className="grid md:grid-cols-4 gap-6">
                            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                <div className="text-2xl font-bold text-green-600 mb-2">
                                    {userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.assessed, 0)}
                                </div>
                                <div className="text-sm text-gray-600">Tests Completed</div>
                            </div>
                            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                <div className="text-2xl font-bold text-orange-600 mb-2">
                                    {userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.inReview, 0)}
                                </div>
                                <div className="text-sm text-gray-600">Awaiting Review</div>
                            </div>
                            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                <div className="text-2xl font-bold text-blue-600 mb-2">
                                    {userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.inProgress, 0)}
                                </div>
                                <div className="text-sm text-gray-600">In Progress</div>
                            </div>
                            <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                                <div className="text-2xl font-bold text-gray-600 mb-2">
                                    {userAnalytics.levelBreakdown.reduce((sum, level) => sum + level.inReview, 0)}
                                </div>
                                <div className="text-sm text-gray-600">In Review</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default AnalyticsTab;