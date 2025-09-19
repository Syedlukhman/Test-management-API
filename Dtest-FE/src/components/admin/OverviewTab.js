// React imports for component functionality
import React, { useState, useEffect } from 'react';
// Moment.js for date formatting and manipulation
import moment from 'moment';
// FontAwesome icons for UI elements
import '@fortawesome/fontawesome-free/css/all.min.css';
// API service for backend communication
import apiService from '../../services/apiService';
// Chart data configuration
import chartData from '../../json/chartData.json';

/**
 * OverviewTab component for admin dashboard overview
 * Displays summary statistics, recent activities, and system metrics
 * @param {Array} tests - Array of test objects
 * @param {Array} users - Array of user objects
 * @param {Array} analytics - Array of analytics data
 */
const OverviewTab = ({ tests = [], users = [], analytics = [] }) => {
    // Loading state for data refresh operations
    const [loading, setLoading] = useState(false);

    // Current date and time for display
    const currentMonth = moment().format('DD.MM.YYYY HH:mm');
    // Calculate total enrolled tests (tests with assigned users)
    const totalTestEnrolled = tests.filter(test => test.assignedTo?._id !== null
    ).length;

    // Function to load users data from backend
    const loadUsers = async () => {
        try {
            const response = await apiService.getUsers();
            return response;
        } catch (error) {
            console.error('Error loading users:', error);
            throw error;
        }
    };

    // Function to load tests data from backend
    const loadTests = async () => {
        try {
            const response = await apiService.getTests();
            return response;
        } catch (error) {
            console.error('Error loading tests:', error);
            throw error;
        }
    };

    // Function to load analytics data from backend
    const loadAnalytics = async () => {
        try {
            const response = await apiService.getAnalytics();
            return response;
        } catch (error) {
            console.error('Error loading analytics:', error);
            throw error;
        }
    };



    // Calculate summary statistics for dashboard cards
    const summaryData = {
        totalUsers: users.length || 0,
        activeUsers: users.filter((u) => u.status === "enabled").length || 0,
        pendingReviews: tests.filter((t) => t.status === "In Progress").length || 0,
        totalTestEnrolled: totalTestEnrolled || 0
    };

    // Function to get appropriate icon for different activity types
    const getStatusIcon = (type) => {
        const iconMap = {
            'test_submission': 'fas fa-file-alt',
            'user_login': 'fas fa-user',
            'assessment_completed': 'fas fa-check-circle',
            'test_assigned': 'fas fa-clipboard-list',
            'user_registration': 'fas fa-user-plus'
        };
        const iconClass = iconMap[type] || 'fas fa-chart-bar';
        return <i className={`${iconClass} text-blue-600`}></i>;
    };

    // Function to get color classes based on status
    const getStatusColor = (status) => {
        const colors = {
            'completed': 'bg-green-500',
            'active': 'bg-blue-500',
            'excellent': 'bg-purple-500',
            'pending': 'bg-yellow-500',
            'new': 'bg-indigo-500'
        };
        return colors[status] || 'bg-gray-500';
    };

    // Function to refresh all dashboard data
    const handleRefresh = async () => {
        setLoading(true);
        try {
            // Load all data concurrently for better performance
            await Promise.all([
                loadUsers(),
                loadTests(),
                loadAnalytics()
            ]);
        } catch (error) {
            console.error('Error refreshing data:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
                <h3 className="text-2xl font-bold mb-2">
                    Dashboard Overview
                </h3>
                <p className="text-blue-100">
                    Welcome back! Here's what's happening with your TestSuite Pro platform today.
                </p>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">
                                Total Users
                            </p>
                            <p className="text-3xl font-bold text-gray-900">
                                {summaryData.totalUsers.toLocaleString()}
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                                +12% from last month
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">
                                Active Users
                            </p>
                            <p className="text-3xl font-bold text-gray-900">
                                {summaryData.activeUsers.toLocaleString()}
                            </p>
                            <p className="text-xs text-green-600 mt-1">
                                +8% from last week
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-green-100 text-green-600">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">
                                Pending Reviews
                            </p>
                            <p className="text-3xl font-bold text-gray-900">
                                {summaryData.pendingReviews}
                            </p>
                            <p className="text-xs text-yellow-600 mt-1">
                                Requires attention
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 mb-1">
                                Total Tests
                            </p>
                            <p className="text-3xl font-bold text-gray-900">
                                {summaryData.totalTestEnrolled}
                            </p>
                            <p className="text-xs text-purple-600 mt-1">
                                +15% from last month
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Additional Insights */}
            {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i className="fas fa-chart-line mr-2 text-blue-600"></i>
                            Performance Metrics
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Average Score</span>
                                <span className="font-semibold text-green-600">{chartData.summary.averageScore}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Completion Rate</span>
                                <span className="font-semibold text-blue-600">{chartData.summary.completionRate}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Top Level</span>
                                <span className="font-semibold text-purple-600">{chartData.summary.topPerformingLevel}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i className="fas fa-clock mr-2"></i>
                            Activity Insights
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Most Active Day</span>
                                <span className="font-semibold text-indigo-600">{chartData.summary.mostActiveDay}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Peak Hours</span>
                                <span className="font-semibold text-orange-600">{chartData.summary.peakHours}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Active Days</span>
                                <span className="font-semibold text-teal-600">{chartData.summary.activeDaysTracked} days</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                        <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <i className="fas fa-bullseye mr-2 text-pink-600"></i>
                            Quick Stats
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Test Categories</span>
                                <span className="font-semibold text-pink-600">{chartData.summary.testCategories}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Success Rate</span>
                                <span className="font-semibold text-emerald-600">94.2%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Response Time</span>
                                <span className="font-semibold text-cyan-600">1.2s avg</span>
                            </div>
                        </div>
                    </div>
                </div> */}

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                    <h4 className="text-xl font-semibold text-gray-800 flex items-center">
                        <i className="fas fa-bell mr-2 text-yellow-600"></i>
                        Recent Activity
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">Latest updates from your platform</p>
                </div>
                <div className="p-6">
                    <div className="space-y-4">
                        {tests && tests.length > 0 ? tests.slice(0, 10).map((test, index) => {
                            // Enhanced activity rendering with proper data structure
                            const getActivityContent = () => {
                                if (test.status === 'In Review') {
                                    return {
                                        icon: 'fas fa-eye',
                                        color: 'text-orange-600',
                                        title: `Test "${test.title}" awaiting review`,
                                        details: [
                                            test.createdBy?.name ? `Reviewer: ${test.createdBy.name}` : 'No reviewer assigned',
                                            test.submittedBy?.name ? `Submitted by: ${test.submittedBy.name}` : 'Unknown submitter',
                                            `Level: ${test.level || 'N/A'}`,
                                            `Type: ${test.type || 'N/A'}`
                                        ],
                                        timestamp: test.submittedAt ? moment(test.submittedAt, 'DD.MM.YYYY HH:mm').format('DD.MM.YYYY HH:mm') : 'No submission date'
                                    };
                                }

                                if (test.status === "In Progress") {
                                    return {
                                        icon: 'fas fa-play-circle',
                                        color: 'text-blue-600',
                                        title: test.assignedTo?.name !== undefined ? `Assigned to: ${test.assignedTo?.name}` : 'Yet to be Assigned',
                                        details: [
                                            test.assignedTo?.name !== undefined ? `Assigned to: ${test.assignedTo?.name}` : 'No assignee',
                                            `Title: "${test.title}"`,
                                            `Level: ${test.level || 'N/A'}`,
                                            `Type: ${test.type || 'N/A'}`
                                        ],
                                        timestamp: test.assignedAt ? moment(test.assignedAt, 'DD.MM.YYYY HH:mm').format('DD.MM.YYYY HH:mm') : 'Unknown time'
                                    };
                                }

                                if (test.status === "Assessed") {
                                    return {
                                        icon: 'fas fa-chart-line',
                                        color: 'text-green-600',
                                        title: `Assessment completed`,
                                        details: [
                                            `Student: ${test.assignedTo?.name || 'Unknown'}`,
                                            `Score: ${test.assessment?.score || 0}%`,
                                            `Grade: ${test.assessment?.grade || 'N/A'}`,
                                            `Level: ${test.level || 'N/A'}`
                                        ],
                                        timestamp: test.assessment?.assessedAt ? moment(test.assessment.assessedAt, 'DD.MM.YYYY HH:mm').format('DD.MM.YYYY HH:mm') : 'Recently'
                                    };
                                }

                                // Default fallback for other statuses
                                return {
                                    icon: 'fas fa-clipboard-list',
                                    color: 'text-gray-600',
                                    title: `Test: "${test.title}"`,
                                    details: [
                                        `Status: ${test.status || 'Unknown'}`,
                                        test.assignedTo?.name ? `Assigned to: ${test.assignedTo.name}` : 'No assignee',
                                        `Level: ${test.level || 'N/A'}`,
                                        `Type: ${test.type || 'N/A'}`
                                    ],
                                    timestamp: test.createdAt ? moment(test.createdAt, 'DD.MM.YYYY HH:mm').format('DD.MM.YYYY HH:mm') : 'Unknown time'
                                };
                            };

                            const activity = getActivityContent();

                            return (
                                <div key={`${test._id || test.id || index}`} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className={`w-3 h-3 rounded-full ${getStatusColor(test.status)} animate-pulse`}></div>
                                    </div>
                                    <div className="flex-shrink-0 text-xl">
                                        <i className={`${activity.icon} ${activity.color}`}></i>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-900 mb-1">
                                            {activity.title}
                                        </p>
                                        <div className="space-y-1">
                                            {activity.details.map((detail, detailIndex) => (
                                                <p key={detailIndex} className="text-xs text-gray-600">
                                                    {detail}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                                            {activity.timestamp}

                                        </span>
                                    </div>
                                </div>
                            );
                        }) : (
                            <div className="text-center py-8">
                                <i className="fas fa-inbox text-4xl text-gray-300 mb-4"></i>
                                <p className="text-gray-500">No recent activity to display</p>
                            </div>
                        )}
                    </div>

                    {/* View All Activity Button */}
                    {tests && tests.length > 10 && (
                        <div className="mt-6 text-center">
                            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center justify-center mx-auto">
                                <i className="fas fa-chevron-down mr-2"></i>
                                View All Activity ({tests.length} total)
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
export default OverviewTab