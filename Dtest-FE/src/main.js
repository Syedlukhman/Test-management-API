// const App = () => {
//     const [user, setUser] = useState(null);
//     const [token, setToken] = useState(null);

//     const handleLogin = (userData, authToken) => {
//         setUser(userData);
//         setToken(authToken);
//     };

//     const handleLogout = () => {
//         setUser(null);
//         setToken(null);
//     };

//     if (!user) {
//         return <Login onLogin={handleLogin} />;
//     }

//     return (
//         <div className="min-h-screen bg-gray-50">
//             <Header user={user} onLogout={handleLogout} />
//             {user.role === "admin" ? (
//                 <AdminDashboard user={user} />
//             ) : (
//                 <UserDashboard user={user} />
//             )}
//         </div>
//     );
// };

import React, { useState, useEffect } from 'react';
import Login from './login';
import Header from './header';
import AdminDashboard from './admin';
import UserDashboard from './user';
import apiService from './apiService';

const Main = () => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check for existing authentication on component mount
    useEffect(() => {
        const checkExistingAuth = () => {
            try {
                const storedToken = localStorage.getItem('authToken');
                const storedUser = localStorage.getItem('userData');
                
                if (storedToken && storedUser) {
                    const userData = JSON.parse(storedUser);
                    setUser(userData);
                    setToken(storedToken);
                }
            } catch (error) {
                console.error('Error restoring authentication:', error);
                // Clear invalid data
                localStorage.removeItem('authToken');
                localStorage.removeItem('userData');
            } finally {
                setLoading(false);
            }
        };
        
        checkExistingAuth();
    }, []);

    const handleLogin = (userData, authToken) => {
        setUser(userData);
        setToken(authToken);
        // Store user data in localStorage for persistence
        localStorage.setItem('userData', JSON.stringify(userData));
    };

    const handleLogout = () => {
        setUser(null);
        setToken(null);
        // Clear stored authentication data
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
    };

    // Show loading while checking authentication
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            <Header user={user} onLogout={handleLogout} />
            {user.role === "admin" ? (
                <AdminDashboard user={user} />
            ) : (
                <UserDashboard user={user} />
            )}
        </div>
    );
};

export default Main;