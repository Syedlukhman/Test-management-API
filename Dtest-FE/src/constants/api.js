// API Configuration Constants
// For containerized environment, use '/api' (nginx proxy)
// For local development, use 'http://localhost:5000'
// export const API_BASE_URL = '/';
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000'

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/loginUser',
    LOGOUT: '/logout',
    VERIFY: '/verify-token'
  },
  USERS: {
    BASE: '/users',
    GET_ALL: '/getUsers',
    CREATE: '/addUser',
    UPDATE: '/updateUser',
    DELETE: '/deleteUser',
    GET_BY_ID: '/getUser',
    RESET_PASSWORD: '/users/reset-password'
  },
  TESTS: {
    BASE: '/tests',
    CREATE: '/createTest',
    GET_ALL: '/getTests',
    UPDATE: '/updateTest',
    DELETE: '/deleteTests',
    GET_USER_HISTORY: '/getUserTestHistory',
    GET_PROMPTS: '/getPrompts',
    CREATE_PROMPT: '/createPromt',
    STATISTICS: '/getTestStatistics',
    RESULTS: '/test-results',
    ANALYTICS: '/analytics'
  }
};

// HTTP Methods
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  DELETE: 'DELETE',
  PATCH: 'PATCH'
};

// Request Headers
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json'
};