// API service for handling all HTTP requests to the backend
import { API_BASE_URL, API_ENDPOINTS, HTTP_METHODS, DEFAULT_HEADERS } from '../constants';
import { getStorageItem } from '../utils';

// Helper function to make authenticated API calls with error handling
// Automatically includes authorization token and handles JSON parsing
const makeRequest = async (url, options = {}) => {
    // Get authentication token from storage for authorized requests
    const token = getStorageItem('authToken');

    // Configure request with headers and authentication
    const config = {
        headers: {
            ...DEFAULT_HEADERS,
            ...(token && { 'Authorization': token }),
        },
        ...options,
    };

    try {
        // Make HTTP request to the API endpoint
        const response = await fetch(`${API_BASE_URL}${url}`, config);

        // Handle different response content types (JSON vs text)
        const contentType = response.headers.get('content-type');
        let data;

        if (contentType && contentType.includes('application/json')) {
            const text = await response.text();
            if (text) {
                data = JSON.parse(text);
            } else {
                data = {}; // Empty response
            }
        } else {
            // Non-JSON response
            data = { message: await response.text() };
        }

        if (!response.ok) {
            throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        if (error.name === 'SyntaxError' && error.message.includes('JSON')) {
            throw new Error('Server returned invalid response. Please check if the backend is running.');
        }
        throw error;
    }
};

// Main API service object containing all endpoint methods
const apiService = {
    // Authentication methods for login, logout, and token verification
    // User login with email and password, returns user data and token
    login: async (email, password) => {
        const response = await makeRequest(API_ENDPOINTS.AUTH.LOGIN, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify({ email, password }),
        });

        // Transform backend response to frontend user object format
        return {
            user: {
                id: response._id,
                email: response.email,
                role: response.userType, // Map userType to role
                name: `${response.firstName} ${response.lastName}`,
                firstName: response.firstName,
                lastName: response.lastName,
                userType: response.userType,
            },
            token: response.token,
        };
    },

    // User logout (token cleanup handled by auth hook)
    logout: () => {
        // Token removal is handled by auth hook
        return Promise.resolve();
    },

    // Verify if the current authentication token is valid
    verifyToken: async () => {
        try {
            const response = await makeRequest(API_ENDPOINTS.AUTH.VERIFY, {
                method: HTTP_METHODS.GET,
            });
            return { valid: true, user: response.user };
        } catch (error) {
            return { valid: false };
        }
    },

    // User Management methods for CRUD operations on users
    // Fetch all users from the system
    getUsers: async () => {
        return await makeRequest(API_ENDPOINTS.USERS.GET_ALL);
    },

    // Create a new user with provided data
    addUser: async (userData) => {
        return await makeRequest(API_ENDPOINTS.USERS.CREATE, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify(userData),
        });
    },

    // Update existing user information by ID
    updateUser: async (id, userData) => {
        return await makeRequest(`${API_ENDPOINTS.USERS.UPDATE}/${id}`, {
            method: HTTP_METHODS.PUT,
            body: JSON.stringify(userData),
        });
    },

    // Delete a user by ID from the system
    deleteUser: async (id) => {
        return await makeRequest(`${API_ENDPOINTS.USERS.DELETE}/${id}`, {
            method: HTTP_METHODS.DELETE,
        });
    },

    // Reset user password by ID
    resetPassword: async (id) => {
        return await makeRequest(`${API_ENDPOINTS.USERS.UPDATE}/${id}`, {
            method: HTTP_METHODS.PUT,
            body: JSON.stringify({ resetPassword: true }),
        });
    },

    // Fetch a specific user by ID
    getUser: async (id) => {
        return await makeRequest(`${API_ENDPOINTS.USERS.GET_BY_ID}/${id}`);
    },

    // Test Management methods for handling tests and assessments
    // Fetch user's test results and history
    getTestResults: async () => {
        return await makeRequest(API_ENDPOINTS.TESTS.GET_USER_HISTORY);
    },

    // Get test prompts/requirements based on level and type
    getTestRequirements: async (level, type) => {
        const response = await makeRequest(`${API_ENDPOINTS.TESTS.GET_PROMPTS}?level=${level}&type=${type}`);
        return response;
    },

    // Submit/create a new test with provided data
    submitTest: async (testData) => {
        return await makeRequest(API_ENDPOINTS.TESTS.CREATE, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify(testData),
        });
    },

    // Fetch all tests with optional filtering
    getTests: async (filters = {}) => {
        return await makeRequest(API_ENDPOINTS.TESTS.GET_ALL, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify(filters),
        });
    },

    // Update existing test information
    updateTest: async (testData) => {
        return await makeRequest(API_ENDPOINTS.TESTS.UPDATE, {
            method: HTTP_METHODS.PUT,
            body: JSON.stringify(testData),
        });
    },

    // Delete multiple tests by their IDs
    deleteTests: async (testIds) => {
        return await makeRequest(API_ENDPOINTS.TESTS.DELETE, {
            method: HTTP_METHODS.DELETE,
            body: JSON.stringify({ testIds }),
        });
    },

    // Analytics methods for retrieving system and user statistics
    // Fetch system-wide analytics and statistics
    getAnalytics: async () => {
        return await makeRequest(API_ENDPOINTS.TESTS.STATISTICS);
    },

    // Get user's progress and performance data
    getUserProgress: async () => {
        return await makeRequest(API_ENDPOINTS.TESTS.GET_USER_HISTORY);
    },

    // Prompt management methods for test templates
    // Create a new test prompt/template
    createPrompt: async (promptData) => {
        return await makeRequest(API_ENDPOINTS.TESTS.CREATE_PROMPT, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify(promptData),
        });
    },

    getPrompts: async (filters = {}) => {
        return await makeRequest(API_ENDPOINTS.TESTS.GET_PROMPTS, {
            method: HTTP_METHODS.POST,
            body: JSON.stringify(filters),
        });
    },
};

export default apiService;