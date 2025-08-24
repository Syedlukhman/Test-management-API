const API_BASE_URL = 'http://localhost:5000';

// Helper function to make API calls
const makeRequest = async (url, options = {}) => {
    const token = localStorage.getItem('authToken');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': token }),
        },
        ...options,
    };

    try {
        const response = await fetch(`${API_BASE_URL}${url}`, config);

        // Check if response has content before parsing JSON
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

const apiService = {
    // Authentication
    login: async (email, password) => {
        const response = await makeRequest('/loginUser', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        // Store token in localStorage
        if (response.token) {
            localStorage.setItem('authToken', response.token);
        }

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

    logout: () => {
        localStorage.removeItem('authToken');
    },

    // User Management
    getUsers: async () => {
        return await makeRequest('/getUsers');
    },

    addUser: async (userData) => {
        return await makeRequest('/addUser', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    },

    updateUser: async (id, userData) => {
        return await makeRequest(`/updateUser/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData),
        });
    },

    deleteUser: async (id) => {
        return await makeRequest(`/deleteUser/${id}`, {
            method: 'DELETE',
        });
    },

    resetPassword: async (id) => {
        return await makeRequest(`/updateUser/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ resetPassword: true }),
        });
    },

    getUser: async (id) => {
        return await makeRequest(`/getUser/${id}`);
    },

    // Test Management
    getTestResults: async () => {
        return await makeRequest('/getUserTestHistory');
    },

    getTestRequirements: async (level, type) => {
        const response = await makeRequest(`/getPrompts?level=${level}&type=${type}`);
        return response;
    },

    submitTest: async (testData) => {
        return await makeRequest('/createTest', {
            method: 'POST',
            body: JSON.stringify(testData),
        });
    },

    getTests: async (filters = {}) => {
        console.log("filters")

        return await makeRequest('/getTests', {
            method: 'POST',
            body: JSON.stringify(filters),
        });
    },

    updateTest: async (testData) => {
        return await makeRequest('/updateTest', {
            method: 'PUT',
            body: JSON.stringify(testData),
        });
    },

    deleteTests: async (testIds) => {
        return await makeRequest('/deleteTests', {
            method: 'DELETE',
            body: JSON.stringify({ testIds }),
        });
    },

    // Analytics
    getAnalytics: async () => {
        return await makeRequest('/getTestStatistics');
    },

    getUserProgress: async () => {
        return await makeRequest('/getUserTestHistory');
    },

    // Prompts
    // Prompts
    createPrompt: async (promptData) => {
        return await makeRequest('/createPromt', {
            method: 'POST',
            body: JSON.stringify(promptData),
        });
    },

    getPrompts: async (filters = {}) => {
        return await makeRequest('/getPrompts', {
            method: 'POST',
            body: JSON.stringify(filters),
        });
    },
};

export default apiService;