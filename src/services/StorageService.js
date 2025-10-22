// Refactored from a class to a module with exported functions.
const prefix = 'onlypart_';

function checkAvailability() {
    try {
        const test = '__localStorage_test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (error) {
        console.warn('localStorage is not available:', error);
        return false;
    }
}

const isAvailable = checkAvailability();

function getFullKey(key) {
    return `${prefix}${key}`;
}

/**
 * Get item from storage
 * @param {string} key - Storage key
 * @returns {string|null} - Stored value or null
 */
export function get(key) {
    if (!isAvailable) {
        return null;
    }
    try {
        return localStorage.getItem(getFullKey(key));
    } catch (error) {
        console.error(`Error getting item ${key}:`, error);
        return null;
    }
}

/**
 * Set item in storage
 * @param {string} key - Storage key
 * @param {string} value - Value to store
 */
export function set(key, value) {
    if (!isAvailable) {
        return;
    }
    try {
        localStorage.setItem(getFullKey(key), value);
    } catch (error) {
        console.error(`Error setting item ${key}:`, error);
    }
}

/**
 * Remove item from storage
 * @param {string} key - Storage key
 */
export function remove(key) {
    if (!isAvailable) {
        return;
    }
    try {
        localStorage.removeItem(getFullKey(key));
    } catch (error) {
        console.error(`Error removing item ${key}:`, error);
    }
}

/**
 * Clear all items from storage that match the prefix.
 */
export function clear() {
    if (!isAvailable) {
        return;
    }
    try {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(prefix)) {
                localStorage.removeItem(key);
            }
        });
    } catch (error) {
        console.error('Error clearing storage:', error);
    }
}