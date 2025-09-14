import React from 'react';
import { NOTIFICATION_TYPES, CSS_CLASSES } from '../../constants';

/**
 * Reusable notification modal component
 * @param {object} props - Component props
 * @param {boolean} props.show - Whether to show the modal
 * @param {string} props.title - Modal title
 * @param {string} props.message - Modal message
 * @param {string} props.type - Notification type (success, error, warning, info)
 * @param {Function} props.onClose - Close handler function
 */
const NotificationModal = ({ show, title, message, type = NOTIFICATION_TYPES.ERROR, onClose }) => {
    // Don't render if modal should not be shown
    if (!show) return null;

    // Type checking helpers for conditional styling
    const isSuccess = type === NOTIFICATION_TYPES.SUCCESS;
    const isWarning = type === NOTIFICATION_TYPES.WARNING;
    const isInfo = type === NOTIFICATION_TYPES.INFO;

    // Icon configuration based on type
    const getIconConfig = () => {
        switch (type) {
            case NOTIFICATION_TYPES.SUCCESS:
                return { class: 'fas fa-check-circle text-green-500', color: 'green' };
            case NOTIFICATION_TYPES.WARNING:
                return { class: 'fas fa-exclamation-triangle text-yellow-500', color: 'yellow' };
            case NOTIFICATION_TYPES.INFO:
                return { class: 'fas fa-info-circle text-blue-500', color: 'blue' };
            default:
                return { class: 'fas fa-exclamation-triangle text-red-500', color: 'red' };
        }
    };

    // Button styling based on type
    const getButtonClass = () => {
        if (isSuccess) return CSS_CLASSES.BUTTON.SUCCESS;
        if (isWarning) return CSS_CLASSES.BUTTON.SECONDARY;
        if (isInfo) return CSS_CLASSES.BUTTON.PRIMARY;
        return CSS_CLASSES.BUTTON.ERROR;
    };

    const iconConfig = getIconConfig();
    const buttonClass = getButtonClass();

    return (
        // Modal overlay with backdrop
        <div className={CSS_CLASSES.MODAL.OVERLAY}>
            {/* Modal content container */}
            <div className={CSS_CLASSES.MODAL.CONTAINER}>
                {/* Header with icon and title */}
                <div className="flex items-center mb-4">
                    <div className="flex-shrink-0">
                        <i className={`${iconConfig.class} text-2xl`}></i>
                    </div>
                    <div className="ml-3">
                        <h3 className="text-lg font-medium text-gray-900">{title}</h3>
                    </div>
                </div>
                {/* Message content */}
                <div className="mb-6">
                    <p className="text-sm text-gray-700">{message}</p>
                </div>
                {/* Action buttons */}
                <div className="flex justify-end">
                    <button
                        onClick={onClose}
                        className={buttonClass}
                        autoFocus
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

// Export NotificationModal component as default export
export default NotificationModal;