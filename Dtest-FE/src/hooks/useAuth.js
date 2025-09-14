import { useState, useEffect } from 'react';
import { getStorageItem, setStorageItem, removeStorageItem } from '../utils/storage';
import apiService from '../services/apiService';

/**
 * Custom hook for authentication management
 * @returns {object} Authentication state and methods
 */
export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing authentication on mount
  useEffect(() => {
    const checkExistingAuth = async () => {
      try {
        const storedToken = getStorageItem('authToken');
        const storedUser = getStorageItem('userData');

        if (storedToken && storedUser) {
          // Use stored credentials without verification since verify-token endpoint doesn't exist
          setToken(storedToken);
          setUser(storedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Error checking existing auth:', error);
      } finally {
        setLoading(false);
      }
    };

    checkExistingAuth();
  }, []);

  /**
   * Handle user login
   * @param {object} userData - User data from login response
   * @param {string} authToken - Authentication token
   */
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsAuthenticated(true);
    
    // Store in localStorage
    setStorageItem('authToken', authToken);
    setStorageItem('userData', userData);
  };

  /**
   * Handle user logout
   */
  const logout = async () => {
    try {
      // Call logout API if available
      if (token) {
        await apiService.logout();
      }
    } catch (error) {
      console.error('Logout API call failed:', error);
    } finally {
      clearAuth();
    }
  };

  /**
   * Clear authentication state and storage
   */
  const clearAuth = () => {
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    
    // Clear localStorage
    removeStorageItem('authToken');
    removeStorageItem('userData');
  };

  /**
   * Update user data
   * @param {object} updatedUser - Updated user data
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    setStorageItem('userData', updatedUser);
  };

  return {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    clearAuth
  };
};