// Header component for the application layout
import React from 'react';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { CSS_CLASSES } from '../../constants';
import { getInitials } from '../../utils';

// Header component that displays branding, user info, and logout functionality
const Header = ({ user, onLogout }) => {
    return (
        <header className="bg-white shadow-lg border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-6">
                    {/* Left side - Logo and branding */}
                    <div className="flex items-center space-x-4">
                        {/* Application logo */}
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <span className="text-white text-xl font-bold">D</span>
                        </div>
                        <div>
                            {/* Application title */}
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                DTest Platform
                            </h1>
                            {/* User role badge */}
                            <div className="flex items-center space-x-2 mt-1">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${user.role === 'admin'
                                        ? 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 border border-purple-200'
                                        : 'bg-gradient-to-r from-green-100 to-blue-100 text-green-800 border border-green-200'
                                    }`}>
                                    <span className="mr-1">
                                        {user.role === 'admin' ? <i className="fas fa-crown"></i> : <i className="fas fa-user"></i>}
                                    </span>
                                    {user.role === 'admin' ? 'Administrator' : 'User'} Dashboard
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right side - User info and logout */}
                    <div className="flex items-center space-x-6">
                        {/* User profile section */}
                        <div className="flex items-center space-x-3">
                            {/* User avatar with initials */}
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-white ${
                                user.role === 'admin'
                                    ? CSS_CLASSES.GRADIENT.PRIMARY
                                    : CSS_CLASSES.GRADIENT.SUCCESS
                                }`}>
                                {getInitials(user.name || 'User')}
                            </div>
                            {/* User name and role description */}
                            <div className="text-right">
                                <span className="text-gray-800 font-medium block">Welcome, {user.name}</span>
                                <span className="text-xs text-gray-500">
                                    {user.role === 'admin' ? 'System Administrator' : 'Test Participant'}
                                </span>
                            </div>
                        </div>
                        {/* Logout button */}
                        <button
                            onClick={onLogout}
                            className={CSS_CLASSES.BUTTON.ERROR}
                        >
                            <i className="fas fa-sign-out-alt mr-2"></i>
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

// Export Header component as default export
export default Header;