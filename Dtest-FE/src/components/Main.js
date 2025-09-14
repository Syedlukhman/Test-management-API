
// Main application component that handles authentication and routing
import React from 'react';
import { Login } from './auth';
import { Header } from './layout';
import { AdminDashboard, UserDashboard } from './dashboard';
import { useAuth } from '../hooks';
import { CSS_CLASSES } from '../constants';

// Main component that manages authentication state and renders appropriate views
const Main = () => {
    // Get authentication state and functions from custom hook
    const { user, loading, login, logout } = useAuth();

    // Show loading spinner while authentication state is being determined
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // Show login form if user is not authenticated
    if (!user) {
        return <Login onLogin={login} />;
    }

    // Render authenticated user interface with role-based dashboard
    return (
        <div className="min-h-screen bg-gray-50">
            <Header user={user} onLogout={logout} />
            {/* Render dashboard based on user role */}
            {user.role === "admin" ? (
                <AdminDashboard user={user} />
            ) : (
                <UserDashboard user={user} />
            )}
        </div>
    );
};

// Export Main component for use in other modules
export { Main };