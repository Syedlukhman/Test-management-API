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
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
    const [isFormTouched, setIsFormTouched] = useState({ email: false, password: false });

    // Notification system for displaying errors and messages
    const { showError, hideNotification, showNotificationModal, notificationTitle, notificationMessage, notificationType } = useNotification();

    // Real-time field validation
    const validateField = (field, value) => {
        let error = '';

        if (field === 'email') {
            if (!validateRequired(value)) {
                error = 'Email is required';
            } else if (!isValidEmail(value)) {
                error = 'Please enter a valid email address';
            }
        } else if (field === 'password') {
            if (!validateRequired(value)) {
                error = 'Password is required';
            } else if (value.length < 6) {
                error = 'Password must be at least 6 characters';
            }
        }

        setFieldErrors(prev => ({ ...prev, [field]: error }));
        return error === '';
    };

    // Handle input changes with validation
    const handleInputChange = (field, value) => {
        if (field === 'email') {
            setEmail(value);
        } else if (field === 'password') {
            setPassword(value);
        }

        // Mark field as touched
        setIsFormTouched(prev => ({ ...prev, [field]: true }));

        // Validate if field has been touched
        if (isFormTouched[field]) {
            validateField(field, value);
        }
    };

    // Handle form submission and authentication
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Mark all fields as touched
        setIsFormTouched({ email: true, password: true });

        // Validate all fields
        const isEmailValid = validateField('email', email);
        const isPasswordValid = validateField('password', password);

        if (!isEmailValid || !isPasswordValid) {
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
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 sm:px-6 lg:px-8">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
                <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Login card container */}
            <div className="relative bg-white/80 backdrop-blur-sm p-8 sm:p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/20">
                {/* Application branding */}
                <div className="text-center mb-8">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
                        <i className="fas fa-graduation-cap text-white text-2xl"></i>
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">TestSuite Pro</h1>
                    <p className="text-gray-600 mt-2 font-medium">Test Preparation Platform</p>
                    <p className="text-gray-500 text-sm mt-1">Sign in to access your dashboard</p>
                </div>

                {/* Login form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Email input field */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">
                            Email Address
                            <span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i className="fas fa-envelope text-gray-400"></i>
                            </div>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => handleInputChange('email', e.target.value)}
                                onBlur={() => setIsFormTouched(prev => ({ ...prev, email: true }))}
                                className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${fieldErrors.email && isFormTouched.email
                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50'
                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500 bg-white'
                                    }`}
                                placeholder="Enter your email address"
                                autoComplete="email"
                            />
                            {!fieldErrors.email && email && (
                                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                    <i className="fas fa-check text-green-500"></i>
                                </div>
                            )}
                        </div>
                        {fieldErrors.email && isFormTouched.email && (
                            <p className="text-red-500 text-sm flex items-center mt-1">
                                <i className="fas fa-exclamation-circle mr-1"></i>
                                {fieldErrors.email}
                            </p>
                        )}
                    </div>

                    {/* Password input field */}
                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700">
                            Password
                            <span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i className="fas fa-lock text-gray-400"></i>
                            </div>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => handleInputChange('password', e.target.value)}
                                onBlur={() => setIsFormTouched(prev => ({ ...prev, password: true }))}
                                className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${fieldErrors.password && isFormTouched.password
                                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500 bg-red-50'
                                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500 bg-white'
                                    }`}
                                placeholder="Enter your password"
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                            </button>
                        </div>
                        {fieldErrors.password && isFormTouched.password && (
                            <p className="text-red-500 text-sm flex items-center mt-1">
                                <i className="fas fa-exclamation-circle mr-1"></i>
                                {fieldErrors.password}
                            </p>
                        )}
                    </div>

                    {/* Submit button with enhanced loading state */}
                    <button
                        type="submit"
                        disabled={loading || (isFormTouched.email && fieldErrors.email) || (isFormTouched.password && fieldErrors.password)}
                        className={`w-full py-3 px-4 rounded-xl font-semibold text-white transition-all duration-200 transform ${loading
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl'
                            } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
                    >
                        {loading ? (
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                Signing in...
                            </div>
                        ) : (
                            <div className="flex items-center justify-center">
                                <i className="fas fa-sign-in-alt mr-2"></i>
                                Sign In
                            </div>
                        )}
                    </button>
                </form>

                {/* Additional info */}
                <div className="mt-8 text-center">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center justify-center text-blue-600 mb-2">
                            <i className="fas fa-info-circle mr-2"></i>
                            <span className="font-semibold text-sm">Demo Credentials</span>
                        </div>
                        <div className="text-xs text-blue-700 space-y-1">
                            <p><strong>Admin:</strong> admin@testsuitepro.com / admin123</p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 text-center text-xs text-gray-500">
                    <p>© 2024 TestSuite Pro Platform. All rights reserved.</p>
                </div>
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