import { useState, useEffect } from 'react';
import apiService from './apiService';
import LineChart from './lineChart';
import BarChart from './barChart';
import DoughnutChart from './donutChart';
import moment from 'moment';
import chartData from './json/chartData.json';
import '@fortawesome/fontawesome-free/css/all.min.css';

const AdminDashboard = ({ user }) => {
    const [activeTab, setActiveTab] = useState("overview");
    const [users, setUsers] = useState([]);
    const [tests, setTests] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showAddUser, setShowAddUser] = useState(false);
    const [showEditUser, setShowEditUser] = useState(false);
    const [showDeleteUser, setShowDeleteUser] = useState(false);
    const [showResetPassword, setShowResetPassword] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [notificationMessage, setNotificationMessage] = useState('');
    const [notificationTitle, setNotificationTitle] = useState('');
    const [notificationType, setNotificationType] = useState('error'); // 'error' or 'success'

    // Notification Modal Component
    const NotificationModal = () => {
        if (!showNotificationModal) return null;

        const isSuccess = notificationType === 'success';
        const iconClass = isSuccess ? 'fas fa-check-circle text-green-500' : 'fas fa-exclamation-triangle text-red-500';
        const buttonClass = isSuccess
            ? 'px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors'
            : 'px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors';

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4">
                    <div className="flex items-center mb-4">
                        <div className="flex-shrink-0">
                            <i className={`${iconClass} text-2xl`}></i>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-lg font-medium text-gray-900">{notificationTitle}</h3>
                        </div>
                    </div>
                    <div className="mb-6">
                        <p className="text-sm text-gray-700">{notificationMessage}</p>
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={() => setShowNotificationModal(false)}
                            className={buttonClass}
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // Show notification function
    const showNotification = (message, title, type = 'error') => {
        setNotificationMessage(message);
        setNotificationTitle(title);
        setNotificationType(type);
        setShowNotificationModal(true);
    };

    // Convenience functions
    const showError = (message, title = 'Error') => {
        showNotification(message, title, 'error');
    };

    const showSuccess = (message, title = 'Success') => {
        showNotification(message, title, 'success');
    };


    useEffect(() => {
        loadUsers();
        loadAnalytics();
        loadTests();

        // Set up polling for real-time updates
        const interval = setInterval(() => {
            loadUsers();
            loadTests();
            loadAnalytics();
        }, 30000); // Refresh every 30 seconds

        return () => clearInterval(interval);
    }, []);

    const loadUsers = async () => {
        try {
            const userData = await apiService.getUsers();
            setUsers(userData);
        } catch (error) {
            console.error("Error loading users:", error);
            showError(error.message || "Failed to load users. Please refresh the page.", "Load Users Error");
        } finally {
            setLoading(false);
        }
    };

    const loadTests = async () => {
        try {
            const testData = await apiService.getTests();
            console.log(testData)
            setTests(testData);
        } catch (error) {
            console.error("Error loading Tests:", error);
            showError(error.message || "Failed to load tests. Please refresh the page.", "Load Tests Error");
        } finally {
            setLoading(false);
        }
    };

    const loadAnalytics = async () => {
        try {
            const analyticsData = await apiService.getAnalytics();
            setAnalytics(analyticsData);
        } catch (error) {
            console.error("Error loading analytics:", error);
            showError(error.message || "Failed to load analytics data. Please refresh the page.", "Load Analytics Error");
        }
    };


    const handleEditUser = (user) => {
        setEditingUser(user);
        setShowEditUser(true);
    };
    const handleResetPassword = (user) => {
        setEditingUser(user);
        setShowResetPassword(true);
    };
    const handleDeleteUser = (user) => {
        setEditingUser(user);
        setShowDeleteUser(true);
    };

    const OverviewTab = () => {

        const currentMonth = moment().format('DD.MM.YYYY HH:mm');
        const totalTestEnrolled = tests.filter(test => test.assignedTo?._id !== null
        ).length;



        // Use dummy data if no real data available
        const summaryData = {
            totalUsers: users.length || 0,
            activeUsers: users.filter((u) => u.status === "enabled").length || 0,
            pendingReviews: tests.filter((t) => t.status === "In Progress").length || 0,
            totalTestEnrolled: totalTestEnrolled || 0
        };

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

        const handleRefresh = async () => {
            setLoading(true);
            try {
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
                        Welcome back! Here's what's happening with your DTest platform today.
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


    const UsersTab = () => {
        // State for search and filtering
        const [searchTerm, setSearchTerm] = useState('');
        const [filterStatus, setFilterStatus] = useState('');
        const [filterUserType, setFilterUserType] = useState('');
        const [sortBy, setSortBy] = useState('name');
        // Using parent component's modal states and users data
        // Removed duplicate local state variables

        // Helper functions
        const getUserTypeIcon = (userType) => {
            switch (userType) {
                case 'admin': return <i className="fas fa-crown text-yellow-600"></i>;
                case 'user': return <i className="fas fa-user text-blue-600"></i>;
                default: return <i className="fas fa-user text-gray-600"></i>;
            }
        };

        const getStatusColor = (status) => {
            switch (status) {
                case 'enabled': return 'bg-green-100 text-green-800';
                case 'disabled': return 'bg-red-100 text-red-800';
                case 'pending': return 'bg-yellow-100 text-yellow-800';
                default: return 'bg-gray-100 text-gray-800';
            }
        };

        const filteredAndSortedUsers = () => {
            let filtered = users.filter(user => {
                const matchesSearch = searchTerm === '' ||
                    user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.email.toLowerCase().includes(searchTerm.toLowerCase());

                const matchesStatus = filterStatus === '' || user.status === filterStatus;
                const matchesUserType = filterUserType === '' || user.userType === filterUserType;

                return matchesSearch && matchesStatus && matchesUserType;
            });

            // Sort users
            filtered.sort((a, b) => {
                switch (sortBy) {
                    case 'name':
                        return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
                    case 'email':
                        return a.email.localeCompare(b.email);
                    case 'status':
                        return a.status.localeCompare(b.status);
                    case 'userType':
                        return a.userType.localeCompare(b.userType);
                    case 'loginCount':
                        return (b.loginCount || 0) - (a.loginCount || 0);
                    default:
                        return 0;
                }
            });

            return filtered;
        };

        const getUserStats = () => {
            const total = users.length;
            const enabled = users.filter(u => u.status === 'enabled').length;
            const disabled = users.filter(u => u.status === 'disabled').length;
            const admins = users.filter(u => u.userType === 'admin').length;
            const regularUsers = users.filter(u => u.userType === 'user').length;

            return { total, enabled, disabled, admins, regularUsers };
        };

        // Handler functions are now using parent component's state
        // Removed duplicate local handlers

        const stats = getUserStats();

        const AddUserModal = () => {
            const [formData, setFormData] = useState({
                firstName: "",
                lastName: "",
                email: "",
                userType: "user",
                expiryDate: "",
            });
            const [loading, setLoading] = useState(false);
            const [error, setError] = useState("");
            const [showErrorModal, setShowErrorModal] = useState(false);

            const handleSubmit = async (e) => {
                e.preventDefault();
                setLoading(true);
                setError("");

                try {
                    // Prepare user data for API
                    const userData = {
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        email: formData.email,
                        userType: formData.userType,
                        ...(formData.userType === 'user' && {
                            loginExpiry: formData.expiryDate ?
                                moment(formData.expiryDate).endOf('day').format('DD.MM.YYYY HH:mm') :
                                moment().add(31, 'days').endOf('day').format('DD.MM.YYYY HH:mm')
                        })
                    };

                    // Call API to create user
                    const response = await apiService.addUser(userData);

                    // Show success message
                    showSuccess(`User created successfully! Password sent to ${formData.email}`, 'User Created');

                    // Reset form and close modal
                    setFormData({
                        firstName: "",
                        lastName: "",
                        email: "",
                        userType: "user",
                        expiryDate: "",
                    });
                    setShowAddUser(false);

                    // Reload users list
                    await loadUsers();

                } catch (error) {
                    console.error("Error creating user:", error);
                    setError(error.message || "Failed to create user. Please try again.");

                    setShowErrorModal(true);
                } finally {
                    setLoading(false);
                }
            };

            // Error Modal Component
            const ErrorModal = () => {
                if (!showErrorModal) return null;

                return (
                    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60]">
                        <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md mx-4">
                            <div className="flex items-center mb-4">
                                <div className="flex-shrink-0">
                                    <i className="fas fa-exclamation-triangle text-red-500 text-2xl"></i>
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-lg font-medium text-gray-900">Error Creating User</h3>
                                </div>
                            </div>
                            <div className="mb-6">
                                <p className="text-sm text-gray-700">{error}</p>
                            </div>
                            <div className="flex justify-end">
                                <button
                                    onClick={() => {
                                        setShowErrorModal(false);
                                        setError("");
                                    }}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                                >
                                    OK
                                </button>
                            </div>
                        </div>
                    </div>
                );
            };

            return (
                <>
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                            <h3 className="text-xl font-semibold mb-6">Add New User</h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        First Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.firstName}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                firstName: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Last Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.lastName}
                                        onChange={(e) =>
                                            setFormData({ ...formData, lastName: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Email *
                                    </label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData({ ...formData, email: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        User Type *
                                    </label>
                                    <select
                                        value={formData.userType}
                                        onChange={(e) =>
                                            setFormData({ ...formData, userType: e.target.value })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={loading}
                                    >
                                        <option value="user">User</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Expiry Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.expiryDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                expiryDate: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={loading}
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        If not specified, defaults to 31 days from today
                                    </p>
                                </div>
                                <div className="flex space-x-3 pt-4">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {loading ? "Creating..." : "Add User"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddUser(false)}
                                        disabled={loading}
                                        className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                    <ErrorModal />
                </>
            );
        };

        const EditUserModal = () => {
            const [formData, setFormData] = useState({
                firstName: editingUser?.firstName || "",
                lastName: editingUser?.lastName || "",
                email: editingUser?.email || "",
                userType: editingUser?.userType || "user",
                status: editingUser?.status || "enabled",
                expiryDate: editingUser?.loginExpiry ?
                    moment(editingUser.loginExpiry, 'DD.MM.YYYY HH:mm').format('YYYY-MM-DD') : "",
            });
            const [loading, setLoading] = useState(false);
            const [error, setError] = useState("");

            const handleSubmit = async (e) => {
                e.preventDefault();
                setLoading(true);
                setError("");

                try {
                    // Prepare user data for API
                    const userData = {
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        email: formData.email,
                        userType: formData.userType,
                        status: formData.status,
                        ...(formData.userType === 'user' && {
                            loginExpiry: formData.expiryDate ?
                                moment(formData.expiryDate).endOf('day').format('DD.MM.YYYY HH:mm') :
                                moment().add(31, 'days').endOf('day').format('DD.MM.YYYY HH:mm')
                        })
                    };

                    // Call API to update user
                    await apiService.updateUser(editingUser._id, userData);

                    // Show success message
                    showSuccess(`User updated successfully!`, 'User Updated');

                    // Close modal and reload users
                    setShowEditUser(false);
                    setEditingUser(null);
                    await loadUsers();

                } catch (error) {
                    console.error("Error updating user:", error);
                    setError(error.message || "Failed to update user. Please try again.");
                } finally {
                    setLoading(false);
                }
            };

            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-semibold mb-6">Edit User</h3>

                        {error && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    First Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.firstName}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            firstName: e.target.value,
                                        })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Last Name *
                                </label>
                                <input
                                    type="text"
                                    value={formData.lastName}
                                    onChange={(e) =>
                                        setFormData({ ...formData, lastName: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({ ...formData, email: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    User Type *
                                </label>
                                <select
                                    value={formData.userType}
                                    onChange={(e) =>
                                        setFormData({ ...formData, userType: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={loading}
                                >
                                    <option value="user">User</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Status *
                                </label>
                                <select
                                    value={formData.status}
                                    onChange={(e) =>
                                        setFormData({ ...formData, status: e.target.value })
                                    }
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={loading}
                                >
                                    <option value="enabled">Enable</option>
                                    <option value="disabled">Disable</option>
                                </select>
                            </div>
                            {formData.userType === 'user' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Expiry Date (Optional)
                                    </label>
                                    <input
                                        type="date"
                                        value={formData.expiryDate}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                expiryDate: e.target.value,
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={loading}
                                        min={new Date().toISOString().split('T')[0]}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        If not specified, defaults to 31 days from today
                                    </p>
                                </div>
                            )}
                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? "Updating..." : "Update User"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditUser(false);
                                        setEditingUser(null);
                                    }}
                                    disabled={loading}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            );
        };

        const DeleteUserModal = () => {
            const [loading, setLoading] = useState(false);
            const [error, setError] = useState("");

            const handleDelete = async () => {
                setLoading(true);
                setError("");

                try {
                    await apiService.deleteUser(editingUser._id);
                    showSuccess(`User ${editingUser.firstName} ${editingUser.lastName} deleted successfully!`, 'User Deleted');

                    setShowDeleteUser(false);
                    setEditingUser(null);
                    await loadUsers();
                } catch (error) {
                    console.error("Error deleting user:", error);
                    setError(error.message || "Failed to delete user. Please try again.");
                } finally {
                    setLoading(false);
                }
            };

            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-semibold mb-4 text-red-600">Delete User</h3>

                        {error && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                                {error}
                            </div>
                        )}

                        <p className="mb-6 text-gray-700">
                            Are you sure you want to delete <strong>{editingUser?.firstName} {editingUser?.lastName}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="flex space-x-3">
                            <button
                                onClick={handleDelete}
                                disabled={loading}
                                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
                            >
                                {loading ? "Deleting..." : "Delete User"}
                            </button>
                            <button
                                onClick={() => {
                                    setShowDeleteUser(false);
                                    setEditingUser(null);
                                }}
                                disabled={loading}
                                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            );
        };

        const ResetPasswordModal = () => {
            const [loading, setLoading] = useState(false);
            const [error, setError] = useState("");

            const handleResetPassword = async () => {
                setLoading(true);
                setError("");

                try {
                    await apiService.resetPassword(editingUser._id);
                    showSuccess(`Password reset successfully! New password sent to ${editingUser.email}`, 'Password Reset');
                    setShowResetPassword(false);
                    setEditingUser(null);
                } catch (error) {
                    console.error("Error resetting password:", error);
                    setError(error.message || "Failed to reset password. Please try again.");
                } finally {
                    setLoading(false);
                }
            };

            return (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                        <h3 className="text-xl font-semibold mb-4 text-green-600">Reset Password</h3>

                        {error && (
                            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                                {error}
                            </div>
                        )}

                        <div className="mb-6">
                            <p className="text-gray-700 mb-2">
                                Are you sure you want to reset the password for:
                            </p>
                            <p className="font-medium text-gray-900">
                                {editingUser?.firstName} {editingUser?.lastName}
                            </p>
                            <p className="text-sm text-gray-600">
                                {editingUser?.email}
                            </p>
                            <p className="text-sm text-yellow-600 mt-3 p-2 bg-yellow-50 rounded flex items-center">
                                <i className="fas fa-exclamation-triangle mr-2"></i>
                                A new password will be generated and sent to their email.
                            </p>
                        </div>

                        <div className="flex space-x-3">
                            <button
                                onClick={() => {
                                    setShowResetPassword(false);
                                    setEditingUser(null);
                                }}
                                disabled={loading}
                                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleResetPassword}
                                disabled={loading}
                                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
                            >
                                {loading ? "Resetting..." : "Reset Password"}
                            </button>
                        </div>
                    </div>
                </div>
            );
        };

        return (
            <div className="space-y-6">
                {/* Header Section */}
                <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold mb-2 flex items-center">
                                <i className="fas fa-users mr-3"></i>
                                User Management
                            </h3>
                            <p className="text-indigo-100 text-sm">
                                Manage user accounts, permissions, and access controls
                            </p>
                        </div>
                        <button
                            onClick={() => setShowAddUser(true)}
                            className="bg-white text-indigo-600 px-6 py-3 rounded-lg hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600 transition-all duration-200 font-medium shadow-lg"
                        >
                            <i className="fas fa-plus mr-2"></i>
                            Add New User
                        </button>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 card-hover">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                                <i className="fas fa-users text-xl"></i>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Users</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 card-hover">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                                <i className="fas fa-check-circle text-xl"></i>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Active</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.enabled}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 card-hover">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-red-100 text-red-600 mr-4">
                                <i className="fas fa-times-circle text-xl"></i>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Inactive</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.disabled}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 card-hover">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                                <i className="fas fa-crown text-xl"></i>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Admins</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.admins}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 card-hover">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-indigo-100 text-indigo-600 mr-4">
                                <i className="fas fa-user text-xl"></i>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-600">Regular Users</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.regularUsers}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Filter Controls */}
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <i className="fas fa-search mr-2"></i>Search Users
                            </label>
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <i className="fas fa-filter mr-2"></i>Filter by Status
                            </label>
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            >
                                <option value="">All Statuses</option>
                                <option value="enabled">Active</option>
                                <option value="disabled">Inactive</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <i className="fas fa-user-tag mr-2"></i>Filter by Type
                            </label>
                            <select
                                value={filterUserType}
                                onChange={(e) => setFilterUserType(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            >
                                <option value="">All Types</option>
                                <option value="admin">Admin</option>
                                <option value="user">User</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <i className="fas fa-sort mr-2"></i>Sort by
                            </label>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            >
                                <option value="name">Name</option>
                                <option value="email">Email</option>
                                <option value="status">Status</option>
                                <option value="userType">User Type</option>
                                <option value="loginCount">Login Count</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                            Showing {filteredAndSortedUsers().length} of {users.length} users
                        </div>
                        {(searchTerm || filterStatus || filterUserType) && (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterStatus('');
                                    setFilterUserType('');
                                    setSortBy('name');
                                }}
                                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                    {filteredAndSortedUsers().length === 0 ? (
                        <div className="text-center py-16">
                            <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <div className="text-4xl text-gray-400">
                                    <i className="fas fa-users"></i>
                                </div>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                {searchTerm || filterStatus || filterUserType ? 'No users found' : 'No users yet'}
                            </h3>
                            <p className="text-gray-500 mb-6">
                                {searchTerm || filterStatus || filterUserType
                                    ? 'Try adjusting your search or filter criteria.'
                                    : 'Get started by adding your first user to the system.'}
                            </p>
                            {!(searchTerm || filterStatus || filterUserType) && (
                                <button
                                    onClick={() => setShowAddUser(true)}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <i className="fas fa-plus mr-2"></i>
                                    Add First User
                                </button>
                            )}
                        </div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-user mr-2"></i>User
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-envelope mr-2"></i>Email
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-chart-bar mr-2"></i>Status
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-sign-in-alt mr-2"></i>Logins
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-clock mr-2"></i>Expiry
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                        <i className="fas fa-cog mr-2"></i>Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredAndSortedUsers().map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                                                        {user.firstName.charAt(0)}{user.lastName.charAt(0)}
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="flex items-center">
                                                        <span className="text-sm font-semibold text-gray-900">
                                                            {user.firstName} {user.lastName}
                                                        </span>
                                                        <span className="ml-2 text-lg">
                                                            {getUserTypeIcon(user.userType)}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-500 capitalize">
                                                        {user.userType}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{user.email}</div>
                                            <div className="text-xs text-gray-500">Contact Email</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                                                <span className={`w-2 h-2 mr-2 rounded-full ${user.status === 'enabled' ? 'bg-green-400' : user.status === 'disabled' ? 'bg-red-400' : 'bg-yellow-400'}`}></span>
                                                {user.status === 'enabled' ? 'Active' : user.status === 'disabled' ? 'Inactive' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {user.userType === 'admin' ? '∞' : (user.loginCount || 0)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {user.userType === 'admin' ? 'Unlimited' : 'Total logins'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {user.loginExpiry ? moment(user.loginExpiry, 'DD.MM.YYYY HH:mm').format('MMM DD, YYYY') : 'No expiry'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {user.loginExpiry ? moment(user.loginExpiry, 'DD.MM.YYYY HH:mm').format('HH:mm') : 'Permanent access'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                            <div className="flex items-center space-x-2">
                                                <button
                                                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                                    onClick={() => handleEditUser(user)}
                                                    title="Edit user details"
                                                >
                                                    <i className="fas fa-edit mr-1"></i>
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleResetPassword(user)}
                                                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200"
                                                    title="Reset user password"
                                                >
                                                    <i className="fas fa-key mr-1"></i>
                                                    Reset
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteUser(user)}
                                                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-lg text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                                                    title="Delete user"
                                                >
                                                    <i className="fas fa-trash mr-1"></i>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {showAddUser && <AddUserModal />}
                {showEditUser && <EditUserModal />}
                {showDeleteUser && <DeleteUserModal />}
                {showResetPassword && <ResetPasswordModal />}
            </div>
        );
    };



    const TestsTab = () => {
        const [testLevel, setTestLevel] = useState('A1');
        const [testType, setTestType] = useState('email');
        const [selectedPrompt, setSelectedPrompt] = useState('');
        const [customTitle, setCustomTitle] = useState('');
        const [customInstructions, setCustomInstructions] = useState('');
        const [useCustomPrompt, setUseCustomPrompt] = useState(false);
        const [prompts, setPrompts] = useState([]);
        const [loading, setLoading] = useState(false);
        const [loadingPrompts, setLoadingPrompts] = useState(false);
        const [tests, setTests] = useState([]);
        const [availableUsers, setAvailableUsers] = useState([]);
        const [selectedTest, setSelectedTest] = useState(null);
        const [assignedUser, setAssignedUser] = useState('');
        const [testStatus, setTestStatus] = useState('');
        const [assessment, setAssessment] = useState({
            score: '',
            maxScore: '',
            grade: '',
            remarks: '',
            recommendations: ''
        });
        const [showUpdateModal, setShowUpdateModal] = useState(false);
        const [showConfirmModal, setShowConfirmModal] = useState(false);
        const [showResultModal, setShowResultModal] = useState(false);
        const [showCreateTestModal, setShowCreateTestModal] = useState(false);
        const [showAssessmentModal, setShowAssessmentModal] = useState(false);
        const [resultMessage, setResultMessage] = useState('');
        const [resultType, setResultType] = useState('');
        const [loadingTests, setLoadingTests] = useState(false);
        const [pendingUpdate, setPendingUpdate] = useState(null);
        const [assessmentData, setAssessmentData] = useState({
            score: '',
            maxScore: '',
            grade: '',
            remarks: '',
            recommendations: ''
        });
        const [searchTerm, setSearchTerm] = useState('');
        const [filterStatus, setFilterStatus] = useState('all');
        const [filterLevel, setFilterLevel] = useState('all');
        const [sortBy, setSortBy] = useState('date');

        useEffect(() => {
            loadTests();
            loadUsers();
        }, []);

        useEffect(() => {
            if (testLevel && testType) {
                loadPrompts();
            }
        }, [testLevel, testType]);

        const loadTests = async () => {
            try {
                setLoadingTests(true);
                const response = await apiService.getTests();
                console.log(response)
                setTests(response);
            } catch (error) {
                console.error('Error loading tests:', error);
                showResult('Failed to load tests', 'error');
            } finally {
                setLoadingTests(false);
            }
        };

        const loadUsers = async () => {
            try {
                const response = await apiService.getUsers();
                const usersWithFullName = response.map(user => ({
                    ...user,
                    displayName: `${user.firstName} ${user.lastName}`
                }));
                setAvailableUsers(usersWithFullName);
            } catch (error) {
                console.error('Error loading users:', error);
                showResult('Failed to load users', 'error');
            }
        };

        const loadPrompts = async () => {
            try {
                setLoadingPrompts(true);
                const response = await apiService.getPrompts({
                    level: testLevel,
                    type: testType
                });
                setPrompts(response || []);
            } catch (error) {
                console.error('Error loading prompts:', error);
                showResult('Failed to load prompts', 'error');
            } finally {
                setLoadingPrompts(false);
            }
        };

        const showResult = (message, type) => {
            setResultMessage(message);
            setResultType(type);
            setShowResultModal(true);

            if (type === 'success') {
                setTimeout(() => {
                    setShowResultModal(false);
                }, 3000);
            }
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            setLoading(true);

            try {
                let testData;

                if (useCustomPrompt) {
                    if (!customTitle.trim() || !customInstructions.trim()) {
                        throw new Error('Please fill in both title and instructions for the custom prompt');
                    }

                    // Create new prompt first
                    const promptData = {
                        type: testType,
                        title: customTitle,
                        instructions: customInstructions,
                        level: testLevel,
                        createdBy: {
                            id: user._id,
                            name: user.name
                        }
                    };

                    await apiService.createPrompt(promptData);

                    // Create test with flat structure
                    testData = {
                        level: testLevel,
                        type: testType,
                        title: customTitle,
                        instructions: customInstructions
                    };
                } else {
                    if (!selectedPrompt) {
                        throw new Error('Please select a prompt or choose to create a custom one');
                    }

                    const prompt = prompts.find(p => p._id === selectedPrompt);
                    if (!prompt) {
                        throw new Error('Selected prompt not found');
                    }

                    // Create test with flat structure
                    testData = {
                        level: testLevel,
                        type: prompt.type,
                        title: prompt.title,
                        instructions: prompt.instructions
                    };
                }

                const response = await apiService.submitTest(testData);
                showResult(`Test created successfully! Test ID: ${response.testId}`, 'success');

                // Reset form and close modal
                setSelectedPrompt('');
                setCustomTitle('');
                setCustomInstructions('');
                setUseCustomPrompt(false);
                setTestLevel('A1');
                setTestType('email');
                setShowCreateTestModal(false);
                loadTests();
                loadPrompts();

            } catch (error) {
                console.error('Error creating test:', error);
                showResult(error.message || 'Failed to create test. Please try again.', 'error');
            } finally {
                setLoading(false);
            }
        };

        const handleUpdateTest = (test) => {
            setSelectedTest(test);
            setAssignedUser(test.assignedTo?.id || '');
            setTestStatus(test.status || '');
            setAssessment(test.assessment || {
                score: '',
                maxScore: '',
                grade: '',
                remarks: '',
                recommendations: ''
            });
            setShowUpdateModal(true);
        };

        const handleAssessTest = (test) => {
            setSelectedTest(test);
            setAssessmentData({
                score: test.assessment?.score || '',
                maxScore: test.assessment?.maxScore || '',
                grade: test.assessment?.grade || '',
                remarks: test.assessment?.remarks || '',
                recommendations: test.assessment?.recommendations || ''
            });
            setShowAssessmentModal(true);
        };

        const handleViewAssessedTest = (test) => {
            setSelectedTest(test);
            setAssessmentData({
                score: test.assessment?.score || '',
                maxScore: test.assessment?.maxScore || '',
                grade: test.assessment?.grade || '',
                remarks: test.assessment?.remarks || '',
                recommendations: test.assessment?.recommendations || ''
            });
            setShowAssessmentModal(true);
        };

        const getGradeColor = (grade) => {
            switch (grade?.toUpperCase()) {
                case 'A':
                    return 'bg-green-100 border-green-300 text-green-800';
                case 'B':
                    return 'bg-blue-100 border-blue-300 text-blue-800';
                case 'C':
                    return 'bg-yellow-100 border-yellow-300 text-yellow-800';
                case 'D':
                    return 'bg-red-100 border-red-300 text-red-800';
                default:
                    return 'bg-gray-100 border-gray-300 text-gray-800';
            }
        };

        const handleSaveAssessment = async () => {
            try {
                setLoading(true);
                await apiService.updateTest({
                    _id: selectedTest._id,
                    status: 'Assessed',
                    assessment: assessmentData
                });
                setShowAssessmentModal(false);
                setSelectedTest(null);
                setAssessmentData({
                    score: '',
                    maxScore: '',
                    grade: '',
                    remarks: '',
                    recommendations: ''
                });
                loadTests();
                showResult('Assessment saved successfully!', 'success');
            } catch (error) {
                console.error('Error saving assessment:', error);
                showResult('Failed to save assessment. Please try again.', 'error');
            } finally {
                setLoading(false);
            }
        };

        const prepareUpdate = () => {
            if (!selectedTest) return;

            const updateData = {
                _id: selectedTest._id
            };

            if (testStatus) updateData.status = testStatus;
            if (assignedUser) {
                const user = availableUsers.find(u => u._id === assignedUser);
                if (user) {
                    updateData.assignedTo = {
                        id: user._id,
                        name: user.displayName
                    };
                }
            }

            setPendingUpdate(updateData);
            setShowUpdateModal(false);
            setShowConfirmModal(true);
        };

        const confirmUpdate = async () => {
            if (!pendingUpdate) return;

            try {
                setLoading(true);
                await apiService.updateTest(pendingUpdate);
                showResult('Test updated successfully!', 'success');
                setShowConfirmModal(false);
                setPendingUpdate(null);
                loadTests();
            } catch (error) {
                console.error('Error updating test:', error);
                showResult(error.message || 'Failed to update test', 'error');
            } finally {
                setLoading(false);
            }
        };

        const handleDeleteTests = async (testIds) => {
            if (!window.confirm('Are you sure you want to delete the selected tests?')) {
                return;
            }

            try {
                setLoading(true);
                await apiService.deleteTests(testIds);
                showResult('Tests deleted successfully!', 'success');
                loadTests();
            } catch (error) {
                console.error('Error deleting tests:', error);
                showResult(error.message || 'Failed to delete tests', 'error');
            } finally {
                setLoading(false);
            }
        };

        const getStatusBadgeClass = (status) => {
            switch (status) {
                case 'Assessed':
                    return 'bg-green-100 text-green-800 border-green-200';
                case 'In Review':
                    return 'bg-yellow-100 text-yellow-800 border-yellow-200';
                case 'In Progress':
                    return 'bg-blue-100 text-blue-800 border-blue-200';

                case 'Completed':
                    return 'bg-indigo-100 text-indigo-800 border-indigo-200';
                default:
                    return 'bg-gray-100 text-gray-800 border-gray-200';
            }
        };

        const getTestTypeIcon = (type) => {
            switch (type?.toLowerCase()) {
                case 'email':
                    return <i className="fas fa-envelope text-blue-600"></i>;
                case 'letter':
                    return <i className="fas fa-pen text-green-600"></i>;
                case 'essay':
                    return <i className="fas fa-file-alt text-purple-600"></i>;
                case 'report':
                    return <i className="fas fa-chart-bar text-orange-600"></i>;
                default:
                    return <i className="fas fa-clipboard-list text-gray-600"></i>;
            }
        };

        const getLevelColor = (level) => {
            switch (level) {
                case 'A1':
                    return 'bg-green-100 text-green-800 border-green-200';
                case 'A2':
                    return 'bg-blue-100 text-blue-800 border-blue-200';
                case 'B1':
                    return 'bg-yellow-100 text-yellow-800 border-yellow-200';
                case 'B2':
                    return 'bg-orange-100 text-orange-800 border-orange-200';
                case 'C1':
                    return 'bg-red-100 text-red-800 border-red-200';
                case 'C2':
                    return 'bg-purple-100 text-purple-800 border-purple-200';
                default:
                    return 'bg-gray-100 text-gray-800 border-gray-200';
            }
        };

        const filteredAndSortedTests = tests.filter(test => {
            const matchesSearch = test.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                test.assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = filterStatus === 'all' || test.status === filterStatus;
            const matchesLevel = filterLevel === 'all' || test.level === filterLevel;
            return matchesSearch && matchesStatus && matchesLevel;
        }).sort((a, b) => {
            switch (sortBy) {
                case 'title':
                    return (a.title || '').localeCompare(b.title || '');
                case 'status':
                    return (a.status || '').localeCompare(b.status || '');
                case 'level':
                    return (a.level || '').localeCompare(b.level || '');
                case 'date':
                default:
                    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
            }
        });

        const getTestStats = () => {
            const total = tests.length;
            const assessed = tests.filter(t => t.status === 'Assessed').length;
            const inReview = tests.filter(t => t.status === 'In Review').length;
            const inProgress = tests.filter(t => t.status === 'In Progress').length;
            return { total, assessed, inReview, inProgress };
        };

        const stats = getTestStats();

        return (
            <div className="space-y-8">
                {/* Professional Header Section */}
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold mb-2 flex items-center">
                                <i className="fas fa-book mr-3"></i>
                                Test Management Center
                            </h3>
                            <p className="text-indigo-100 text-sm">
                                Create, assign, and assess language proficiency tests with comprehensive tracking
                            </p>
                        </div>
                        <div className="hidden md:flex items-center space-x-6">
                            <div className="text-center">
                                <div className="text-2xl font-bold">{stats.total}</div>
                                <div className="text-xs text-indigo-100">Total Tests</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold">{stats.assessed}</div>
                                <div className="text-xs text-indigo-100">Assessed</div>
                            </div>
                            <button
                                onClick={() => setShowCreateTestModal(true)}
                                className="bg-white text-indigo-600 px-6 py-3 rounded-lg hover:bg-indigo-50 transition-colors font-semibold shadow-lg flex items-center space-x-2"
                            >
                                <i className="fas fa-plus"></i>
                                <span>Create Test</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Tests</p>
                                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                            </div>
                            <div className="text-2xl">
                                <i className="fas fa-chart-bar text-blue-600"></i>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Assessed</p>
                                <p className="text-2xl font-bold text-green-600">{stats.assessed}</p>
                            </div>
                            <div className="text-2xl">
                                <i className="fas fa-check-circle text-green-600"></i>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">In Review</p>
                                <p className="text-2xl font-bold text-yellow-600">{stats.inReview}</p>
                            </div>
                            <div className="text-2xl">
                                <i className="fas fa-hourglass-half text-yellow-600"></i>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-100">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">In Progress</p>
                                <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                            </div>
                            <div className="text-2xl">
                                <i className="fas fa-sync-alt text-blue-600"></i>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Mobile Create Button */}
                <div className="md:hidden">
                    <button
                        onClick={() => setShowCreateTestModal(true)}
                        className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                    >
                        <i className="fas fa-plus"></i>
                        <span>Create New Test</span>
                    </button>
                </div>

                {/* Search and Filter Controls */}
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4 mb-6">
                        <div className="flex-1">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="Search tests by title or assigned user..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                                />
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <i className="fas fa-search text-gray-400"></i>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                            <select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                            >
                                <option value="all">All Status</option>
                                <option value="Assessed">Assessed</option>
                                <option value="In Review">In Review</option>
                                <option value="In Progress">In Progress</option>

                                <option value="Completed">Completed</option>
                            </select>
                            <select
                                value={filterLevel}
                                onChange={(e) => setFilterLevel(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                            >
                                <option value="all">All Levels</option>
                                <option value="A1">A1</option>
                                <option value="A2">A2</option>
                                <option value="B1">B1</option>
                                <option value="B2">B2</option>
                                <option value="C1">C1</option>
                                <option value="C2">C2</option>
                            </select>
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                            >
                                <option value="date">Sort by Date</option>
                                <option value="title">Sort by Title</option>
                                <option value="status">Sort by Status</option>
                                <option value="level">Sort by Level</option>
                            </select>
                        </div>
                    </div>

                    {/* Results Summary */}
                    <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                            <span className="text-sm font-medium text-gray-600">
                                Showing {filteredAndSortedTests.length} of {tests.length} tests
                            </span>
                            {(searchTerm || filterStatus !== 'all' || filterLevel !== 'all') && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setFilterStatus('all');
                                        setFilterLevel('all');
                                        setSortBy('date');
                                    }}
                                    className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Tests List */}
                    <div className="">
                        <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                            <i className="fas fa-clipboard-list mr-2"></i>
                            Test Management Dashboard
                        </h3>
                        {loadingTests ? (
                            <div className="text-center py-8">Loading tests...</div>
                        ) : filteredAndSortedTests.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="text-gray-400 text-6xl mb-4">
                                    <i className="fas fa-file-alt"></i>
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No tests found</h3>
                                <p className="text-gray-500 mb-6">
                                    {searchTerm || filterStatus !== 'all' || filterLevel !== 'all'
                                        ? 'Try adjusting your search or filter criteria.'
                                        : 'Get started by creating your first test.'}
                                </p>
                                {!(searchTerm || filterStatus !== 'all' || filterLevel !== 'all') && (
                                    <button
                                        onClick={() => setShowCreateTestModal(true)}
                                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                    >
                                        <i className="fas fa-plus mr-2"></i>
                                        Create Test
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                                {filteredAndSortedTests.map((test, index) => (
                                    <div
                                        key={test._id}
                                        className={`bg-white rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg group ${test.status === 'Assessed'
                                            ? 'cursor-pointer border-l-4 border-l-green-500 hover:border-l-green-600'
                                            : 'border-gray-200 hover:border-indigo-300'
                                            }`}
                                        onClick={test.status === 'Assessed' ? () => handleViewAssessedTest(test) : undefined}
                                    >
                                        {/* Card Header */}
                                        <div className="p-6 pb-4">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-start space-x-3 flex-1">
                                                    <div className="flex-shrink-0">
                                                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                                                            <span className="text-white text-lg">{getTestTypeIcon(test.type)}</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-lg font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                                                            {test.title || 'Untitled Test'}
                                                        </h4>
                                                        <p className="text-sm text-gray-500 mt-1">
                                                            ID: {test._id?.slice(-8) || 'N/A'} • Created {new Date(test.createdAt || Date.now()).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                {test.status === 'Assessed' && test.assessment?.grade && (
                                                    <div className={`px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm ${getGradeColor(test.assessment.grade)}`}>
                                                        <span className="flex items-center">
                                                            <i className="fas fa-trophy mr-1"></i>
                                                            Grade {test.assessment.grade.toUpperCase()}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Badges Row */}
                                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getLevelColor(test.level)}`}>
                                                    <i className="fas fa-book mr-1"></i>
                                                    {test.level}
                                                </span>
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                                    <span className="mr-1">{getTestTypeIcon(test.type)}</span>
                                                    {test.type}
                                                </span>
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(test.status)}`}>
                                                    <span className="w-1.5 h-1.5 mr-2 rounded-full bg-current"></span>
                                                    {test.status || 'Pending'}
                                                </span>
                                            </div>
                                            {/* Assessment Results */}
                                            {test.status === 'Assessed' && test.assessment && (
                                                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 mb-4 border border-green-200">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <h5 className="text-sm font-semibold text-gray-800 flex items-center">
                                                            <i className="fas fa-chart-bar mr-2"></i>
                                                            Assessment Results
                                                        </h5>
                                                        <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full">
                                                            Completed
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="bg-white rounded-lg p-3 text-center">
                                                            <div className="text-2xl font-bold text-indigo-600">
                                                                {test.assessment.score}
                                                            </div>
                                                            <div className="text-xs text-gray-500">Score</div>
                                                            <div className="text-xs text-gray-400">out of {test.assessment.maxScore}</div>
                                                        </div>
                                                        <div className="bg-white rounded-lg p-3 text-center">
                                                            <div className={`text-2xl font-bold ${test.assessment.grade?.toUpperCase() === 'A' ? 'text-green-600' :
                                                                test.assessment.grade?.toUpperCase() === 'B' ? 'text-blue-600' :
                                                                    test.assessment.grade?.toUpperCase() === 'C' ? 'text-yellow-600' :
                                                                        test.assessment.grade?.toUpperCase() === 'D' ? 'text-red-600' :
                                                                            'text-gray-600'
                                                                }`}>
                                                                {test.assessment.grade?.toUpperCase()}
                                                            </div>
                                                            <div className="text-xs text-gray-500">Grade</div>
                                                            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                                                <div
                                                                    className="bg-indigo-600 h-1.5 rounded-full"
                                                                    style={{ width: `${(test.assessment.score / test.assessment.maxScore) * 100}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Footer */}
                                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                                            <div className="flex items-center justify-between mb-4">
                                                {/* User Assignment */}
                                                <div className="flex items-center space-x-3">
                                                    {test.assignedTo && test.assignedTo.name ? (
                                                        <div className="flex items-center space-x-2">
                                                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                                                <span className="text-sm font-medium text-indigo-600">
                                                                    {test.assignedTo.name.charAt(0).toUpperCase()}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-900">{test.assignedTo.name}</p>
                                                                <p className="text-xs text-gray-500">Assigned User</p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center space-x-2">
                                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                                                <i className="fas fa-user text-gray-400"></i>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-medium text-gray-500">Unassigned</p>
                                                                <p className="text-xs text-gray-400">No user assigned</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                {test.status === 'Assessed' && (
                                                    <div className="text-right">
                                                        <p className="text-xs text-indigo-600 font-medium flex items-center">
                                                            <i className="fas fa-sparkles mr-1"></i>
                                                            Click to view details
                                                        </p>
                                                        <p className="text-xs text-gray-400">Full assessment report</p>
                                                    </div>
                                                )}
                                            </div>
                                            {/* Action Buttons */}
                                            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                                                <div className="flex space-x-2">
                                                    {/* Show Assign button only for unassigned tests that are not assessed */}
                                                    {!test.assignedTo && test.status !== 'Assessed' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleUpdateTest(test);
                                                            }}
                                                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                                                            title="Assign test to a user"
                                                        >
                                                            <i className="fas fa-user mr-1.5"></i>
                                                            Assign
                                                        </button>
                                                    )}
                                                    {/* Show Assessment button only for tests with status 'In Review' */}
                                                    {test.status === 'In Review' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleAssessTest(test);
                                                            }}
                                                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200"
                                                            title="Assess this test"
                                                        >
                                                            <i className="fas fa-chart-bar mr-1.5"></i>
                                                            Assess
                                                        </button>
                                                    )}
                                                    {/* Edit/Update button for all non-assessed tests */}
                                                    {test.status !== 'Assessed' && (
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleUpdateTest(test);
                                                            }}
                                                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                                            title="Edit test details"
                                                        >
                                                            <i className="fas fa-edit mr-1.5"></i>
                                                            Edit
                                                        </button>
                                                    )}
                                                </div>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
                                                            handleDeleteTests([test._id]);
                                                        }
                                                    }}
                                                    className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                                                    title="Delete this test"
                                                >
                                                    <i className="fas fa-trash mr-1.5"></i>
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Create Test Modal */}
                    {showCreateTestModal && (
                        <div className="fixed inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
                            <div className="relative mx-auto border w-full max-w-2xl shadow-2xl rounded-xl bg-white transform transition-all">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 rounded-t-xl">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                                <i className="fas fa-plus-circle text-white text-xl"></i>
                                            </div>
                                            <h3 className="text-2xl font-bold text-white">Create New Test</h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShowCreateTestModal(false);
                                                setSelectedPrompt('');
                                                setCustomTitle('');
                                                setCustomInstructions('');
                                                setUseCustomPrompt(false);
                                                setTestLevel('A1');
                                                setTestType('email');
                                            }}
                                            className="text-white hover:text-gray-200 transition-colors"
                                        >
                                            <i className="fas fa-times text-xl"></i>
                                        </button>
                                    </div>
                                    <p className="text-blue-100 mt-2">Configure your test settings and prompts</p>
                                </div>

                                {/* Body */}
                                <div className="px-8 py-6">
                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Test Configuration Section */}
                                        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                                            <div className="flex items-center mb-4">
                                                <i className="fas fa-cog text-blue-600 mr-2"></i>
                                                <h4 className="text-lg font-semibold text-gray-800">Test Configuration</h4>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div>
                                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                        <i className="fas fa-layer-group text-blue-500 mr-2"></i>
                                                        Test Level
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            value={testLevel}
                                                            onChange={(e) => setTestLevel(e.target.value)}
                                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                            required
                                                        >
                                                            <option value="A1">A1 - Beginner</option>
                                                            <option value="A2">A2 - Elementary</option>
                                                            <option value="B1">B1 - Intermediate</option>
                                                            <option value="B2">B2 - Upper Intermediate</option>
                                                            <option value="C1">C1 - Advanced</option>
                                                            <option value="C2">C2 - Proficient</option>
                                                        </select>
                                                        <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                        <i className="fas fa-file-alt text-green-500 mr-2"></i>
                                                        Test Type
                                                    </label>
                                                    <div className="relative">
                                                        <select
                                                            value={testType}
                                                            onChange={(e) => setTestType(e.target.value)}
                                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                            required
                                                        >
                                                            <option value="email">Email Writing</option>
                                                            <option value="letter">Letter Writing</option>
                                                        </select>
                                                        <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Prompt Selection Section */}
                                        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                                            <div className="flex items-center mb-4">
                                                <i className="fas fa-lightbulb text-yellow-500 mr-2"></i>
                                                <h4 className="text-lg font-semibold text-gray-800">Prompt Configuration</h4>
                                            </div>

                                            {/* Toggle Switch */}
                                            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 mb-6">
                                                <div className="flex items-center space-x-3">
                                                    <i className="fas fa-magic text-purple-500"></i>
                                                    <div>
                                                        <label htmlFor="useCustomPrompt" className="text-sm font-semibold text-gray-800">
                                                            Create Custom Prompt
                                                        </label>
                                                        <p className="text-xs text-gray-500">Build your own test instructions</p>
                                                    </div>
                                                </div>
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        id="useCustomPrompt"
                                                        checked={useCustomPrompt}
                                                        onChange={(e) => setUseCustomPrompt(e.target.checked)}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                                </label>
                                            </div>

                                            {!useCustomPrompt ? (
                                                <div className="space-y-3">
                                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                        <i className="fas fa-list text-indigo-500 mr-2"></i>
                                                        Select Existing Prompt
                                                    </label>
                                                    {loadingPrompts ? (
                                                        <div className="flex items-center justify-center p-8 bg-white rounded-lg border border-gray-200">
                                                            <div className="flex items-center space-x-2 text-gray-500">
                                                                <i className="fas fa-spinner fa-spin"></i>
                                                                <span>Loading prompts...</span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="relative">
                                                            <select
                                                                value={selectedPrompt}
                                                                onChange={(e) => setSelectedPrompt(e.target.value)}
                                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                                required={!useCustomPrompt}
                                                            >
                                                                <option value="">Select a prompt template...</option>
                                                                {prompts.map((prompt) => (
                                                                    <option key={prompt._id} value={prompt._id}>
                                                                        {prompt.title}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                        </div>
                                                    )}
                                                </div>
                                            ) : (
                                                <div className="space-y-6">
                                                    <div>
                                                        <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                            <i className="fas fa-heading text-blue-500 mr-2"></i>
                                                            Custom Prompt Title
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={customTitle}
                                                            onChange={(e) => setCustomTitle(e.target.value)}
                                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                                                            placeholder="Enter a descriptive title for your prompt..."
                                                            required={useCustomPrompt}
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                            <i className="fas fa-edit text-green-500 mr-2"></i>
                                                            Custom Instructions
                                                        </label>
                                                        <div className="relative">
                                                            <textarea
                                                                value={customInstructions}
                                                                onChange={(e) => setCustomInstructions(e.target.value)}
                                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm resize-none"
                                                                rows="5"
                                                                placeholder="Enter detailed test instructions...\n\nExample:\n- Write a formal email to your manager\n- Include proper greeting and closing\n- Use professional language"
                                                                required={useCustomPrompt}
                                                            />
                                                            <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                                                                {customInstructions.length}/500
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Help Section */}
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <div className="flex items-start space-x-3">
                                                <i className="fas fa-info-circle text-blue-500 mt-0.5"></i>
                                                <div>
                                                    <h5 className="text-sm font-semibold text-blue-800 mb-2">Quick Tips</h5>
                                                    <ul className="text-xs text-blue-700 space-y-1">
                                                        <li>• Choose the appropriate level based on student proficiency</li>
                                                        <li>• Email tests focus on formal/informal communication</li>
                                                        <li>• Letter tests emphasize structure and formatting</li>
                                                        <li>• Custom prompts allow for specific scenarios and requirements</li>
                                                    </ul>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                                            <div className="text-xs text-gray-500">
                                                <i className="fas fa-clock mr-1"></i>
                                                Test creation typically takes 2-3 seconds
                                            </div>
                                            <div className="flex space-x-3">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowCreateTestModal(false);
                                                        setSelectedPrompt('');
                                                        setCustomTitle('');
                                                        setCustomInstructions('');
                                                        setUseCustomPrompt(false);
                                                        setTestLevel('A1');
                                                        setTestType('email');
                                                    }}
                                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2 border border-gray-300"
                                                >
                                                    <i className="fas fa-times"></i>
                                                    <span>Cancel</span>
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={loading}
                                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 shadow-lg"
                                                >
                                                    {loading ? (
                                                        <>
                                                            <i className="fas fa-spinner fa-spin"></i>
                                                            <span>Creating Test...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fas fa-plus-circle"></i>
                                                            <span>Create Test</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Assessment Modal */}
                    {/* Assessment Modal */}
                    {showAssessmentModal && (
                        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 overflow-y-auto h-full w-full z-50">
                            <div className="min-h-screen px-4 py-8">
                                <div className="relative mx-auto max-w-7xl bg-white rounded-lg shadow-2xl">
                                    {/* Header */}
                                    <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 rounded-t-lg">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-xl font-semibold text-white">
                                                {selectedTest?.status === 'Assessed' ? 'Assessment Results' : 'Test Assessment'}
                                            </h3>
                                            <button
                                                onClick={() => {
                                                    setShowAssessmentModal(false);
                                                    setSelectedTest(null);
                                                    setAssessmentData({
                                                        score: '',
                                                        maxScore: '',
                                                        grade: '',
                                                        remarks: '',
                                                        recommendations: ''
                                                    });
                                                }}
                                                className="text-white hover:text-gray-200 transition-colors"
                                            >
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        {/* Test Info */}
                                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                                                <div>
                                                    <span className="font-medium text-gray-600">Student:</span>
                                                    <p className="text-gray-900">{selectedTest?.assignedTo?.name || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Test Type:</span>
                                                    <p className="text-gray-900 capitalize">{selectedTest?.type || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Level:</span>
                                                    <p className="text-gray-900">{selectedTest?.level || 'N/A'}</p>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-600">Status:</span>
                                                    <p className={`font-semibold ${selectedTest?.status === 'Assessed' ? 'text-green-600' :
                                                        selectedTest?.status === 'In Review' ? 'text-orange-600' : 'text-gray-600'
                                                        }`}>
                                                        {selectedTest?.status || 'N/A'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                            {/* Left Column - Test Content */}
                                            <div className="space-y-6">
                                                {/* Test Instructions */}
                                                {selectedTest?.instructions && (
                                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                        <h4 className="text-lg font-semibold text-blue-800 mb-3">Test Instructions</h4>
                                                        <div className="text-blue-700 whitespace-pre-wrap text-base leading-relaxed">
                                                            {selectedTest.instructions}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Student's Answer */}
                                                {selectedTest?.content && (
                                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                        <h4 className="text-lg font-semibold text-green-800 mb-3">Student's Answer</h4>
                                                        <div className="bg-white border border-green-200 rounded-md p-4 max-h-96 overflow-y-auto">
                                                            <div className="text-gray-800 whitespace-pre-wrap text-base leading-relaxed">
                                                                {selectedTest.content}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Right Column - Assessment */}
                                            <div className="space-y-6">
                                                {/* Assessment Results (only show if status is 'Assessed') */}
                                                {selectedTest?.status === 'Assessed' && selectedTest?.assessment && (
                                                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                                        <h4 className="text-lg font-semibold text-purple-800 mb-4">Assessment Results</h4>
                                                        <div className="space-y-4">
                                                            {/* Score Display */}
                                                            <div className="flex items-center justify-between bg-white rounded-lg p-4 border border-purple-200">
                                                                <div className="text-center flex-1">
                                                                    <div className="text-3xl font-bold text-purple-600">
                                                                        {selectedTest.assessment.score || 'N/A'}
                                                                    </div>
                                                                    <div className="text-sm text-gray-600">Score</div>
                                                                </div>
                                                                <div className="text-2xl text-gray-400 mx-4">/</div>
                                                                <div className="text-center flex-1">
                                                                    <div className="text-3xl font-bold text-gray-600">
                                                                        {selectedTest.assessment.maxScore || 'N/A'}
                                                                    </div>
                                                                    <div className="text-sm text-gray-600">Max Score</div>
                                                                </div>
                                                                <div className="ml-6 text-center">
                                                                    <div className="text-4xl font-bold text-purple-700">
                                                                        {selectedTest.assessment.grade || 'N/A'}
                                                                    </div>
                                                                    <div className="text-sm text-gray-600">Grade</div>
                                                                </div>
                                                            </div>

                                                            {/* Remarks */}
                                                            {selectedTest.assessment.remarks && (
                                                                <div className="bg-white rounded-lg p-4 border border-purple-200">
                                                                    <h5 className="font-medium text-purple-800 mb-2">Remarks</h5>
                                                                    <p className="text-gray-700 text-base leading-relaxed">
                                                                        {selectedTest.assessment.remarks}
                                                                    </p>
                                                                </div>
                                                            )}

                                                            {/* Recommendations */}
                                                            {selectedTest.assessment.recommendations && (
                                                                <div className="bg-white rounded-lg p-4 border border-purple-200">
                                                                    <h5 className="font-medium text-purple-800 mb-2">Recommendations</h5>
                                                                    <p className="text-gray-700 text-base leading-relaxed">
                                                                        {selectedTest.assessment.recommendations}
                                                                    </p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Assessment Form (only show if status is 'In Review') */}
                                                {selectedTest?.status === 'In Review' && (
                                                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                                        <h4 className="text-lg font-semibold text-orange-800 mb-4">Assessment Form</h4>
                                                        <div className="space-y-4">
                                                            <div className="grid grid-cols-2 gap-4">
                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                        Score
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        value={assessmentData.score}
                                                                        onChange={(e) => setAssessmentData({ ...assessmentData, score: e.target.value })}
                                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                        placeholder="Enter score"
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                        Max Score
                                                                    </label>
                                                                    <input
                                                                        type="number"
                                                                        value={assessmentData.maxScore}
                                                                        onChange={(e) => setAssessmentData({ ...assessmentData, maxScore: e.target.value })}
                                                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                        placeholder="Enter max score"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    Grade
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={assessmentData.grade}
                                                                    onChange={(e) => setAssessmentData({ ...assessmentData, grade: e.target.value })}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                    placeholder="Enter grade (e.g., A, B, C)"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    Remarks
                                                                </label>
                                                                <textarea
                                                                    value={assessmentData.remarks}
                                                                    onChange={(e) => setAssessmentData({ ...assessmentData, remarks: e.target.value })}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                    rows="4"
                                                                    placeholder="Enter remarks"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    Recommendations
                                                                </label>
                                                                <textarea
                                                                    value={assessmentData.recommendations}
                                                                    onChange={(e) => setAssessmentData({ ...assessmentData, recommendations: e.target.value })}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                    rows="4"
                                                                    placeholder="Enter recommendations"
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Message for other statuses */}
                                                {selectedTest?.status !== 'In Review' && selectedTest?.status !== 'Assessed' && (
                                                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                                                        <div className="text-gray-500">
                                                            <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                            </svg>
                                                            <p className="text-lg font-medium text-gray-600">Test Status: {selectedTest?.status}</p>
                                                            <p className="text-sm text-gray-500 mt-1">

                                                                {selectedTest?.status === 'Completed' && 'This test has been completed but not yet submitted for review.'}
                                                                {!selectedTest?.status && 'Test status information is not available.'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Action Buttons (only show for 'In Review' status) */}
                                        {selectedTest?.status === 'In Review' && (
                                            <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                                                <button
                                                    onClick={() => {
                                                        setShowAssessmentModal(false);
                                                        setSelectedTest(null);
                                                        setAssessmentData({
                                                            score: '',
                                                            maxScore: '',
                                                            grade: '',
                                                            remarks: '',
                                                            recommendations: ''
                                                        });
                                                    }}
                                                    className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={handleSaveAssessment}
                                                    disabled={loading}
                                                    className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                                                >
                                                    {loading ? 'Saving...' : 'Save Assessment'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {showUpdateModal && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                                <div className="mt-3">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Update Test</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Assign to User
                                            </label>
                                            <select
                                                value={assignedUser}
                                                onChange={(e) => setAssignedUser(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="">Select user...</option>
                                                {availableUsers.map((user) => (
                                                    <option key={user._id} value={user._id}>
                                                        {user.displayName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        {selectedTest?.content && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    User's Answer (Read-only)
                                                </label>
                                                <div className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-sm text-gray-700 max-h-32 overflow-y-auto">
                                                    {selectedTest.content}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex justify-end space-x-3 mt-6">
                                        <button
                                            onClick={() => {
                                                setShowUpdateModal(false);
                                                setSelectedTest(null);
                                                setAssignedUser('');
                                                setAssessment({
                                                    score: '',
                                                    maxScore: '',
                                                    grade: '',
                                                    remarks: '',
                                                    recommendations: ''
                                                });
                                            }}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={prepareUpdate}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                        >
                                            Update
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}


                    {showConfirmModal && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                                <div className="mt-3">
                                    <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Update</h3>
                                    <p className="text-sm text-gray-600 mb-4">
                                        Are you sure you want to update this test with the following changes?
                                    </p>
                                    <div className="bg-gray-50 p-3 rounded-md mb-4 text-sm">
                                        {pendingUpdate?.status && <p><strong>Status:</strong> {pendingUpdate.status}</p>}
                                        {pendingUpdate?.assignedTo && <p><strong>Assigned to:</strong> {pendingUpdate.assignedTo.name}</p>}
                                    </div>
                                    <div className="flex justify-end space-x-3">
                                        <button
                                            onClick={() => {
                                                setShowConfirmModal(false);
                                                setPendingUpdate(null);
                                            }}
                                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={confirmUpdate}
                                            disabled={loading}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                        >
                                            {loading ? 'Updating...' : 'Confirm'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {showResultModal && (
                        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                                <div className="mt-3">
                                    <h3 className={`text-lg font-medium mb-4 ${resultType === 'success' ? 'text-green-900' : 'text-red-900'}`}>
                                        {resultType === 'success' ? 'Success' : 'Error'}
                                    </h3>
                                    <p className="text-sm text-gray-600 mb-4">{resultMessage}</p>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => setShowResultModal(false)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                        >
                                            OK
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const AnalyticsTab = () => {
        const [selectedUserId, setSelectedUserId] = useState('');
        const [userAnalytics, setUserAnalytics] = useState(null);

        // Set default user when users are loaded
        useEffect(() => {
            if (users.length > 0 && !selectedUserId) {
                setSelectedUserId(users[0]._id);
            }
        }, [users]);

        // Calculate user-specific analytics when user or analytics data changes
        useEffect(() => {
            if (selectedUserId && analytics && analytics.length > 0) {
                calculateUserAnalytics();
            }
        }, [selectedUserId, analytics]);

        const calculateUserAnalytics = () => {
            const selectedUser = users.find(u => u._id === selectedUserId);
            if (!selectedUser || !analytics) return;



            const levels = ['A1', 'A2', 'B1', 'B2'];
            let totalAssigned = 0;

            const levelBreakdown = levels.map(level => {
                // Find analytics data for this level
                const levelData = analytics.find(item => item._id === level);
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

                // Filter status breakdown for the selected user
                const userStatusData = levelData.statusBreakdown.filter(item =>
                    item.userId && item.userId.toString() === selectedUserId.toString()
                );


                let assessed = 0, inProgress = 0, inReview = 0;
                let totalScores = 0, scoreCount = 0;

                userStatusData.forEach(statusItem => {
                    const count = statusItem.count || 0;
                    switch (statusItem.status) {
                        case 'Assessed':
                            assessed = count;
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
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
                    <nav className="flex space-x-2">
                        <button
                            onClick={() => setActiveTab("overview")}
                            className={`flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${activeTab === "overview"
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                                }`}
                        >
                            <span className="mr-2 text-lg">
                                {activeTab === "overview" ? <i className="fas fa-chart-bar"></i> : <i className="fas fa-chart-line"></i>}
                            </span>
                            Overview
                        </button>
                        <button
                            onClick={() => setActiveTab("analytics")}
                            className={`flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${activeTab === "analytics"
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                                }`}
                        >
                            <span className="mr-2 text-lg">
                                {activeTab === "analytics" ? <i className="fas fa-chart-bar"></i> : <i className="fas fa-chart-area"></i>}
                            </span>
                            Analytics
                        </button>
                        <button
                            onClick={() => setActiveTab("users")}
                            className={`flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${activeTab === "users"
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                                }`}
                        >
                            <span className="mr-2 text-lg">
                                {activeTab === "users" ? <i className="fas fa-users"></i> : <i className="fas fa-user"></i>}
                            </span>
                            Users
                        </button>
                        <button
                            onClick={() => setActiveTab("tests")}
                            className={`flex items-center px-6 py-3 rounded-lg font-medium text-sm transition-all duration-200 ${activeTab === "tests"
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                                : "text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                                }`}
                        >
                            <span className="mr-2 text-lg">
                                {activeTab === "tests" ? <i className="fas fa-pen"></i> : <i className="fas fa-file-alt"></i>}
                            </span>
                            Tests
                        </button>
                    </nav>
                </div>
            </div>

            {activeTab === "overview" && <OverviewTab />}
            {activeTab === "analytics" && <AnalyticsTab />}
            {activeTab === "users" && <UsersTab />}
            {activeTab === "tests" && <TestsTab />}

            <NotificationModal />
        </div>
    );

}
export default AdminDashboard;