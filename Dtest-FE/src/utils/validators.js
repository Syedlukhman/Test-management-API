/**
 * Email validation using regex
 * @param {string} email - Email to validate
 * @returns {boolean} Validation result
 */
export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Password strength validation
 * @param {string} password - Password to validate
 * @returns {object} Validation result with strength level
 */
export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    return { isValid: false, strength: 'weak', message: 'Password is required' };
  }

  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (password.length < minLength) {
    return { isValid: false, strength: 'weak', message: 'Password must be at least 8 characters long' };
  }

  let strength = 'weak';
  let score = 0;

  if (hasUpperCase) score++;
  if (hasLowerCase) score++;
  if (hasNumbers) score++;
  if (hasSpecialChar) score++;
  if (password.length >= 12) score++;

  if (score >= 4) strength = 'strong';
  else if (score >= 2) strength = 'medium';

  return {
    isValid: score >= 2,
    strength,
    message: score >= 2 ? 'Password is valid' : 'Password should contain uppercase, lowercase, numbers, and special characters'
  };
};

/**
 * Required field validation
 * @param {any} value - Value to validate
 * @param {string} fieldName - Name of the field for error message
 * @returns {object} Validation result
 */
export const validateRequired = (value, fieldName = 'Field') => {
  const isEmpty = value === null || value === undefined ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0);

  return {
    isValid: !isEmpty,
    message: isEmpty ? `${fieldName} is required` : ''
  };
};

/**
 * Minimum length validation
 * @param {string} value - Value to validate
 * @param {number} minLength - Minimum required length
 * @param {string} fieldName - Name of the field for error message
 * @returns {object} Validation result
 */
export const validateMinLength = (value, minLength, fieldName = 'Field') => {
  if (!value || typeof value !== 'string') {
    return { isValid: false, message: `${fieldName} is required` };
  }

  const isValid = value.length >= minLength;
  return {
    isValid,
    message: isValid ? '' : `${fieldName} must be at least ${minLength} characters long`
  };
};

/**
 * Maximum length validation
 * @param {string} value - Value to validate
 * @param {number} maxLength - Maximum allowed length
 * @param {string} fieldName - Name of the field for error message
 * @returns {object} Validation result
 */
export const validateMaxLength = (value, maxLength, fieldName = 'Field') => {
  if (!value || typeof value !== 'string') return { isValid: true, message: '' };

  const isValid = value.length <= maxLength;
  return {
    isValid,
    message: isValid ? '' : `${fieldName} must not exceed ${maxLength} characters`
  };
};

/**
 * Numeric validation
 * @param {any} value - Value to validate
 * @param {string} fieldName - Name of the field for error message
 * @returns {object} Validation result
 */
export const validateNumeric = (value, fieldName = 'Field') => {
  const numValue = Number(value);
  const isValid = !isNaN(numValue) && isFinite(numValue);

  return {
    isValid,
    message: isValid ? '' : `${fieldName} must be a valid number`
  };
};

/**
 * Range validation for numbers
 * @param {number} value - Value to validate
 * @param {number} min - Minimum value
 * @param {number} max - Maximum value
 * @param {string} fieldName - Name of the field for error message
 * @returns {object} Validation result
 */
export const validateRange = (value, min, max, fieldName = 'Field') => {
  const numValue = Number(value);
  if (isNaN(numValue)) {
    return { isValid: false, message: `${fieldName} must be a valid number` };
  }

  const isValid = numValue >= min && numValue <= max;
  return {
    isValid,
    message: isValid ? '' : `${fieldName} must be between ${min} and ${max}`
  };
};