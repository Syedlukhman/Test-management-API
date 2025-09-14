import { useState } from 'react';
import { NOTIFICATION_TYPES } from '../constants';

/**
 * Custom hook for notification management
 * @returns {object} Notification state and methods
 */
export const useNotification = () => {
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationTitle, setNotificationTitle] = useState('');
  const [notificationType, setNotificationType] = useState(NOTIFICATION_TYPES.ERROR);

  /**
   * Show a notification
   * @param {string} title - Notification title
   * @param {string} message - Notification message
   * @param {string} type - Notification type (success, error, warning, info)
   */
  const showNotification = (title, message, type = NOTIFICATION_TYPES.ERROR) => {
    setNotificationTitle(title);
    setNotificationMessage(message);
    setNotificationType(type);
    setShowNotificationModal(true);
  };

  /**
   * Show success notification
   * @param {string} message - Success message
   * @param {string} title - Optional title (defaults to 'Success')
   */
  const showSuccess = (message, title = 'Success') => {
    showNotification(title, message, NOTIFICATION_TYPES.SUCCESS);
  };

  /**
   * Show error notification
   * @param {string} message - Error message
   * @param {string} title - Optional title (defaults to 'Error')
   */
  const showError = (message, title = 'Error') => {
    showNotification(title, message, NOTIFICATION_TYPES.ERROR);
  };

  /**
   * Show warning notification
   * @param {string} message - Warning message
   * @param {string} title - Optional title (defaults to 'Warning')
   */
  const showWarning = (message, title = 'Warning') => {
    showNotification(title, message, NOTIFICATION_TYPES.WARNING);
  };

  /**
   * Show info notification
   * @param {string} message - Info message
   * @param {string} title - Optional title (defaults to 'Information')
   */
  const showInfo = (message, title = 'Information') => {
    showNotification(title, message, NOTIFICATION_TYPES.INFO);
  };

  /**
   * Hide the notification modal
   */
  const hideNotification = () => {
    setShowNotificationModal(false);
  };

  /**
   * Clear all notification state
   */
  const clearNotification = () => {
    setShowNotificationModal(false);
    setNotificationMessage('');
    setNotificationTitle('');
    setNotificationType(NOTIFICATION_TYPES.ERROR);
  };

  return {
    // State
    showNotificationModal,
    notificationMessage,
    notificationTitle,
    notificationType,
    
    // Methods
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideNotification,
    clearNotification
  };
};