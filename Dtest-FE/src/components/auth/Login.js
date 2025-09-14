// Login component for user authentication
import React, { useState } from 'react';
import { useNotification } from '../../hooks';
import { NotificationModal } from '../common';
import { CSS_CLASSES, NOTIFICATION_TYPES } from '../../constants';
import { isValidEmail, validateRequired } from '../../utils';
import apiService from '../../services/apiService';

// Login form component that handles user authentication
const Login = ({ onLogin }) => {
    // Form state management
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    // Notification system for displaying errors and messages
    const { showError, hideNotification, showNotificationModal, notificationTitle, notificationMessage, notificationType } = useNotification();

    // Handle form submission and authentication
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Client-side validation
        if (!validateRequired(email) || !validateRequired(password)) {
            showError('Validation Error', 'Please fill in all required fields.');
            return;
        }

        if (!isValidEmail(email)) {
            showError('Validation Error', 'Please enter a valid email address.');
            return;
        }

        // Set loading state and clear previous notifications
        setLoading(true);
        hideNotification();

        try {
            // Attempt login via API service
            const response = await apiService.login(email, password);
            // Call parent component's login handler with user data and token
            onLogin(response.user, response.token);
        } catch (err) {
            // Display error message if login fails
            showError('Login Failed', err.message || 'An error occurred during login.');
        } finally {
            // Reset loading state
            setLoading(false);
        }
    };

    // Render login form UI
    return (
        <div className="min-h-screen flex items-center justify-center gradient-bg">
            {/* Login card container */}
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                {/* Application branding */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">DTest</h1>
                    <p className="text-gray-600 mt-2">Test Preparation Platform</p>
                </div>

                {/* Login form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email input field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Password input field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                    </div>

                    {/* Submit button with loading state */}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full ${CSS_CLASSES.BUTTON.PRIMARY} disabled:opacity-50`}
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                </form>
            </div>

            {/* Notification modal for displaying errors and messages */}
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

// Export Login component as default export
export default Login;