// React imports for component functionality
import React, { useState, useEffect } from 'react';
// Moment.js for date formatting
import moment from 'moment';
// API service for backend communication
import apiService from '../../services/apiService';

/**
 * UsersTab component for admin user management
 * Handles user listing, filtering, sorting, and CRUD operations
 * @param {Array} users - Array of user objects
 * @param {Function} onUserUpdate - Callback for user updates
 * @param {Function} onUserDelete - Callback for user deletion
 * @param {Function} onUserAdd - Callback for user addition
 * @param {Function} showSuccess - Function to show success messages
 * @param {Function} loadUsers - Function to reload users data
 * @param {boolean} showAddUser - State for add user modal visibility
 * @param {Function} setShowAddUser - Setter for add user modal
 * @param {boolean} showEditUser - State for edit user modal visibility
 * @param {Function} setShowEditUser - Setter for edit user modal
 * @param {boolean} showDeleteUser - State for delete user modal visibility
 * @param {Function} setShowDeleteUser - Setter for delete user modal
 * @param {boolean} showResetPassword - State for reset password modal visibility
 * @param {Function} setShowResetPassword - Setter for reset password modal
 * @param {Object} editingUser - Currently selected user for editing
 * @param {Function} setEditingUser - Setter for editing user
 * @param {Function} handleEditUser - Handler for user editing
 * @param {Function} handleResetPassword - Handler for password reset
 * @param {Function} handleDeleteUser - Handler for user deletion
 */
const UsersTab = ({
    users = [],
    onUserUpdate,
    onUserDelete,
    onUserAdd,
    showSuccess,
    loadUsers,
    showAddUser,
    setShowAddUser,
    showEditUser,
    setShowEditUser,
    showDeleteUser,
    setShowDeleteUser,
    showResetPassword,
    setShowResetPassword,
    editingUser,
    setEditingUser,
    handleEditUser,
    handleResetPassword,
    handleDeleteUser
}) => {
    // Local state for search, filtering, and sorting
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterUserType, setFilterUserType] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const [showResultModal, setShowResultModal] = useState(false);
    const [resultMessage, setResultMessage] = useState('');
    const [resultType, setResultType] = useState('');

    // Load initial data when component mounts

    // Helper functions for UI rendering

    // Function to display result messages to the user


    // Function to get appropriate icon for user types
    const getUserTypeIcon = (userType) => {
        switch (userType) {
            case 'admin': return <i className="fas fa-crown text-yellow-600"></i>;
            case 'user': return <i className="fas fa-user text-blue-600"></i>;
            default: return <i className="fas fa-user text-gray-600"></i>;
        }
    };

    // Function to get color classes for user status badges
    const getStatusColor = (status) => {
        switch (status) {
            case 'enabled': return 'bg-green-100 text-green-800';
            case 'disabled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    // Function to filter and sort users based on current criteria
    const filteredAndSortedUsers = () => {
        // Apply search and filter criteria
        let filtered = users.filter(user => {
            const matchesSearch = searchTerm === '' ||
                user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                user.email.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus = filterStatus === '' || user.status === filterStatus;
            const matchesUserType = filterUserType === '' || user.userType === filterUserType;

            return matchesSearch && matchesStatus && matchesUserType;
        });

        // Sort users based on selected criteria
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

    // Function to calculate user statistics for dashboard cards
    const getUserStats = () => {
        const total = users.length;
        const enabled = users.filter(u => u.status === 'enabled').length;
        const disabled = users.filter(u => u.status === 'disabled').length;
        const admins = users.filter(u => u.userType === 'admin').length;
        const regularUsers = users.filter(u => u.userType === 'user').length;

        return { total, enabled, disabled, admins, regularUsers };
    };

    // Handler functions are managed by parent component to maintain state consistency
    // This component focuses on UI rendering and user interactions

    // Calculate current user statistics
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
export default UsersTab;