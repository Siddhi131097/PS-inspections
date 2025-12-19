/**
 * Safe Array Access Utilities
 * 
 * These utilities prevent IndexOutOfBoundsException by safely accessing array elements
 * with proper bounds checking and fallback values.
 */

/**
 * Safely get the first element of an array
 * @param {Array} array - The array to access
 * @param {*} defaultValue - Default value if array is empty or invalid
 * @returns {*} First element or default value
 */
export const safeFirst = (array, defaultValue = null) => {
  if (!Array.isArray(array) || array.length === 0) {
    return defaultValue;
  }
  return array[0] ?? defaultValue;
};

/**
 * Safely get the last element of an array
 * @param {Array} array - The array to access
 * @param {*} defaultValue - Default value if array is empty or invalid
 * @returns {*} Last element or default value
 */
export const safeLast = (array, defaultValue = null) => {
  if (!Array.isArray(array) || array.length === 0) {
    return defaultValue;
  }
  return array[array.length - 1] ?? defaultValue;
};

/**
 * Safely get an element at a specific index
 * @param {Array} array - The array to access
 * @param {number} index - The index to access
 * @param {*} defaultValue - Default value if index is out of bounds
 * @returns {*} Element at index or default value
 */
export const safeGet = (array, index, defaultValue = null) => {
  if (!Array.isArray(array)) {
    return defaultValue;
  }
  if (index < 0 || index >= array.length) {
    return defaultValue;
  }
  return array[index] ?? defaultValue;
};

/**
 * Safely get an element at a specific index (negative index supported, like Python)
 * @param {Array} array - The array to access
 * @param {number} index - The index to access (can be negative)
 * @param {*} defaultValue - Default value if index is out of bounds
 * @returns {*} Element at index or default value
 */
export const safeGetAt = (array, index, defaultValue = null) => {
  if (!Array.isArray(array)) {
    return defaultValue;
  }
  if (array.length === 0) {
    return defaultValue;
  }
  // Handle negative indices (like Python)
  const actualIndex = index < 0 ? array.length + index : index;
  if (actualIndex < 0 || actualIndex >= array.length) {
    return defaultValue;
  }
  return array[actualIndex] ?? defaultValue;
};

/**
 * Safely split a string and get the first element
 * @param {string} str - The string to split
 * @param {string} separator - The separator to split by
 * @param {*} defaultValue - Default value if split results in empty array
 * @returns {*} First element after split or default value
 */
export const safeSplitFirst = (str, separator = ' ', defaultValue = '') => {
  if (typeof str !== 'string' || !str) {
    return defaultValue;
  }
  const parts = str.split(separator);
  return parts.length > 0 ? (parts[0] ?? defaultValue) : defaultValue;
};

/**
 * Safely split a string and get an element at a specific index
 * @param {string} str - The string to split
 * @param {string} separator - The separator to split by
 * @param {number} index - The index to access after split
 * @param {*} defaultValue - Default value if index is out of bounds
 * @returns {*} Element at index after split or default value
 */
export const safeSplitGet = (str, separator, index, defaultValue = '') => {
  if (typeof str !== 'string' || !str) {
    return defaultValue;
  }
  const parts = str.split(separator);
  return safeGet(parts, index, defaultValue);
};

/**
 * Safely access nested array properties with optional chaining
 * @param {Object} obj - The object to access
 * @param {string} path - Dot-separated path (e.g., 'data.results.0.geometry')
 * @param {*} defaultValue - Default value if path doesn't exist
 * @returns {*} Value at path or default value
 */
export const safePath = (obj, path, defaultValue = null) => {
  if (!obj || !path) {
    return defaultValue;
  }
  const keys = path.split('.');
  let current = obj;
  for (const key of keys) {
    if (current == null) {
      return defaultValue;
    }
    // Handle array indices in path
    if (/^\d+$/.test(key)) {
      const index = parseInt(key, 10);
      if (!Array.isArray(current) || index < 0 || index >= current.length) {
        return defaultValue;
      }
      current = current[index];
    } else {
      current = current[key];
    }
    if (current === undefined || current === null) {
      return defaultValue;
    }
  }
  return current ?? defaultValue;
};

/**
 * Check if an array has elements at a specific index
 * @param {Array} array - The array to check
 * @param {number} index - The index to check
 * @returns {boolean} True if index is valid and element exists
 */
export const hasIndex = (array, index) => {
  return Array.isArray(array) && index >= 0 && index < array.length;
};

/**
 * Safely get array length or 0 if not an array
 * @param {Array} array - The array to check
 * @returns {number} Array length or 0
 */
export const safeLength = (array) => {
  return Array.isArray(array) ? array.length : 0;
};

