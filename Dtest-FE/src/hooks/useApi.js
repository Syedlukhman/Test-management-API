import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for API data fetching with loading and error states
 * @param {Function} apiFunction - The API function to call
 * @param {Array} dependencies - Dependencies array for useEffect
 * @param {boolean} immediate - Whether to call the API immediately on mount
 * @returns {object} API state and methods
 */
export const useApi = (apiFunction, dependencies = [], immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);

  const execute = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      setError(err.message || 'An error occurred');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, dependencies);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset
  };
};

/**
 * Custom hook for managing multiple API calls with polling
 * @param {object} apiCalls - Object with API functions
 * @param {number} pollingInterval - Polling interval in milliseconds (0 to disable)
 * @returns {object} Combined API state and methods
 */
export const useMultipleApi = (apiCalls, pollingInterval = 0) => {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const executeAll = useCallback(async () => {
    setLoading(true);
    const newData = {};
    const newErrors = {};

    await Promise.allSettled(
      Object.entries(apiCalls).map(async ([key, apiFunction]) => {
        try {
          const result = await apiFunction();
          newData[key] = result;
        } catch (error) {
          newErrors[key] = error.message || 'An error occurred';
        }
      })
    );

    setData(newData);
    setErrors(newErrors);
    setLoading(false);
  }, [apiCalls]);

  const executeOne = useCallback(async (key, ...args) => {
    if (!apiCalls[key]) {
      throw new Error(`API function '${key}' not found`);
    }

    try {
      setErrors(prev => ({ ...prev, [key]: null }));
      const result = await apiCalls[key](...args);
      setData(prev => ({ ...prev, [key]: result }));
      return result;
    } catch (error) {
      setErrors(prev => ({ ...prev, [key]: error.message || 'An error occurred' }));
      throw error;
    }
  }, [apiCalls]);

  useEffect(() => {
    executeAll();

    if (pollingInterval > 0) {
      const interval = setInterval(executeAll, pollingInterval);
      return () => clearInterval(interval);
    }
  }, [executeAll, pollingInterval]);

  const reset = useCallback(() => {
    setData({});
    setErrors({});
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    errors,
    executeAll,
    executeOne,
    reset
  };
};

/**
 * Custom hook for form submission with API calls
 * @param {Function} submitFunction - The API function to call on submit
 * @returns {object} Form submission state and methods
 */
export const useFormSubmit = (submitFunction) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const submit = useCallback(async (formData) => {
    try {
      setSubmitting(true);
      setSubmitError(null);
      setSubmitSuccess(false);
      
      const result = await submitFunction(formData);
      setSubmitSuccess(true);
      return result;
    } catch (error) {
      setSubmitError(error.message || 'Submission failed');
      throw error;
    } finally {
      setSubmitting(false);
    }
  }, [submitFunction]);

  const reset = useCallback(() => {
    setSubmitting(false);
    setSubmitError(null);
    setSubmitSuccess(false);
  }, []);

  return {
    submitting,
    submitError,
    submitSuccess,
    submit,
    reset
  };
};