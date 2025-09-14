// Admin dashboard component with tabbed interface for managing users, tests, and analytics
import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';
import { LineChart, BarChart, DoughnutChart } from '../charts';
import { NotificationModal } from '../common';
import moment from 'moment';
import chartData from '../../json/chartData.json';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { OverviewTab, TestsTab, AnalyticsTab, UsersTab } from '../admin/index';
import { useNotification, useApi } from '../../hooks';
import { ADMIN_TABS, CSS_CLASSES, NOTIFICATION_TYPES } from '../../constants';

// Main admin dashboard component with comprehensive management features
const AdminDashboard = ({ user }) => {
    // Tab navigation state
    const [activeTab, setActiveTab] = useState("overview");

    // Data state management
    const [users, setUsers] = useState([]);
    const [tests, setTests] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    // Modal visibility state for user management
    const [showAddUser, setShowAddUser] = useState(false);
    const [showEditUser, setShowEditUser] = useState(false);
    const [showDeleteUser, setShowDeleteUser] = useState(false);
    const [showResetPassword, setShowResetPassword] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    // Notification system for user feedback
    const { showSuccess, showError, hideNotification, showNotificationModal, notificationTitle, notificationMessage, notificationType } = useNotification();

    // Initialize data loading and set up real-time updates
    useEffect(() => {
        // Load initial data
        loadUsers();
        loadAnalytics();
        loadTests();

        // Set up polling for real-time updates only when no modals are open
        const interval = setInterval(() => {
            // Only refresh if no user management modals are open
            if (!showAddUser && !showEditUser && !showDeleteUser && !showResetPassword) {
                loadUsers();
                loadTests();
                loadAnalytics();
            }
        }, 30000); // Refresh every 30 seconds

        // Cleanup interval on component unmount
        return () => clearInterval(interval);
    }, [showAddUser, showEditUser, showDeleteUser, showResetPassword]);

    // Load users data from API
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

    // Load tests data from API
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

    // Load analytics data from API
    const loadAnalytics = async () => {
        try {
            const analyticsData = await apiService.getAnalytics();
            setAnalytics(analyticsData);
        } catch (error) {
            console.error("Error loading analytics:", error);
            showError(error.message || "Failed to load analytics data. Please refresh the page.", "Load Analytics Error");
        }
    };

    // User management modal handlers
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

    // Render admin dashboard with tabbed interface
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Tab navigation */}
            <div className="mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-2">
                    <nav className="flex space-x-2">
                        {/* Overview tab button */}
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

                        {/* Analytics tab button */}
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

                        {/* Users management tab button */}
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
                        {/* Tests management tab button */}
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

            {/* Tab content rendering based on active tab */}
            {activeTab === "overview" && (
                <OverviewTab
                    tests={tests}
                    users={users}
                    analytics={analytics}
                />
            )}
            {activeTab === "analytics" && (
                <AnalyticsTab
                    users={users}
                    analytics={analytics}
                    tests={tests}
                />
            )}
            {activeTab === "users" && (
                <UsersTab
                    users={users}
                    onUserUpdate={loadUsers}
                    onUserDelete={loadUsers}
                    onUserAdd={loadUsers}
                    showSuccess={showSuccess}
                    showError={showError}
                    loadUsers={loadUsers}
                    showAddUser={showAddUser}
                    setShowAddUser={setShowAddUser}
                    showEditUser={showEditUser}
                    setShowEditUser={setShowEditUser}
                    showDeleteUser={showDeleteUser}
                    setShowDeleteUser={setShowDeleteUser}
                    showResetPassword={showResetPassword}
                    setShowResetPassword={setShowResetPassword}
                    editingUser={editingUser}
                    setEditingUser={setEditingUser}
                    handleEditUser={handleEditUser}
                    handleResetPassword={handleResetPassword}
                    handleDeleteUser={handleDeleteUser}
                />
            )}
            {activeTab === "tests" && (
                <TestsTab
                    user={user}
                />
            )}

            {/* Global notification modal for user feedback */}
            <NotificationModal
                show={showNotificationModal}
                title={notificationTitle}
                message={notificationMessage}
                type={notificationType}
                onClose={hideNotification}
            />
        </div>
    );

}

// Export AdminDashboard component as default export
export default AdminDashboard;