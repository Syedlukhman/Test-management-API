// UI Constants

// Notification Types
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

// Tab Names
export const ADMIN_TABS = {
  OVERVIEW: 'overview',
  USERS: 'users',
  TESTS: 'tests',
  ANALYTICS: 'analytics'
};

export const USER_TABS = {
  TESTS: 'tests',
  RESULTS: 'results',
  PROGRESS: 'progress'
};

// Chart Themes
export const CHART_THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
};

// Chart Types
export const CHART_TYPES = {
  LINE: 'line',
  BAR: 'bar',
  DOUGHNUT: 'doughnut',
  PIE: 'pie'
};

// Common CSS Classes
export const CSS_CLASSES = {
  BUTTON: {
    PRIMARY: 'px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors',
    SUCCESS: 'px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors',
    ERROR: 'px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors',
    SECONDARY: 'px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors'
  },
  MODAL: {
    OVERLAY: 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50',
    CONTAINER: 'bg-white p-6 rounded-lg shadow-xl w-full max-w-md mx-4'
  },
  GRADIENT: {
    PRIMARY: 'bg-gradient-to-r from-blue-500 to-purple-600',
    SUCCESS: 'bg-gradient-to-r from-green-400 to-blue-500',
    ERROR: 'bg-gradient-to-r from-red-500 to-red-600'
  }
};

// Animation Delays
export const ANIMATION_DELAYS = {
  CHART_ITEM: 100,
  CHART_BAR: 50
};