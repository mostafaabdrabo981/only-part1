
import * as StorageService from './StorageService';
import api from './api'; // Import the centralized Axios instance

// No longer a class, but a module with exported functions.
// This is more idiomatic for React functional components and avoids `this` context issues.

function loadUserFromStorage() {
    try {
        // Prefer per-tab sessionStorage first
        try {
            const sess = sessionStorage.getItem('onlypart_user');
            if (sess) return JSON.parse(sess);
        } catch (e) {
            // ignore
        }

        // Next prefer prefixed StorageService (localStorage with prefix)
        try {
            const pref = StorageService.get('user');
            if (pref) {
                const parsed = JSON.parse(pref);
                try { sessionStorage.setItem('onlypart_user', JSON.stringify(parsed)); } catch (e) {}
                return parsed;
            }
        } catch (e) {}

        // Fallback to legacy key without prefix and migrate it into sessionStorage
        const legacyUserJson = localStorage.getItem('user');
        if (legacyUserJson) {
            const user = JSON.parse(legacyUserJson);
            try { sessionStorage.setItem('onlypart_user', JSON.stringify(user)); } catch (e) {}
            try { StorageService.set('user', JSON.stringify(user)); } catch (e) {}
            return user;
        }
        return null;
    } catch (error) {
        console.error('Error loading user from storage:', error);
        return null;
    }
}

/**
 * Checks if a user is currently logged in.
 * @returns {boolean} - True if the user is logged in, false otherwise.
 */
export function isLoggedIn() {
    const user = loadUserFromStorage();
    return user !== null && user.name && user.email;
}

/**
 * Gets the current user's data.
 * @returns {Object|null} - The current user object or null if not logged in.
 */
export function getCurrentUser() {
    return loadUserFromStorage();
}

/**
 * Logs in the user.
 * @param {string} email - The user's email.
 * @param {string} password - The user's password.
 * @returns {Promise<Object>} - The user object if login is successful, with token.
 * @throws {Error} - If login fails.
 */
export async function login(email, password) {
    try {
        const response = await api.post('/auth/login', { email, password });

        if (response.data.success && response.data.data) {
            const { user, accessToken, token } = response.data.data;
            const tokenToStore = accessToken || token || null;
            // Store user data and token in sessionStorage (per-tab)
            try { sessionStorage.setItem('onlypart_user', JSON.stringify({ ...user, token: tokenToStore })); } catch(e) {}
            return { user, token: tokenToStore };
        } else {
            throw new Error(response.data.message || 'فشل تسجيل الدخول');
        }
    } catch (error) {
        console.error('API Login error:', error);
        // Axios wraps the error in error.response.data
        const message = error.response?.data?.message || error.message || 'فشل تسجيل الدخول';
        throw new Error(message);
    }
}

/**
 * Registers a new user.
 * @param {Object} userData - User registration data (name, email, password, phone, address).
 * @returns {Promise<Object>} - The new user object and token if registration is successful.
 * @throws {Error} - If registration fails.
 */
export async function register(userData) {
    try {
        const response = await api.post('/auth/register', userData);

        if (response.data.success && response.data.data) {
            const { user, accessToken, token } = response.data.data;
            const tokenToStore = accessToken || token || null;
            return { user, token: tokenToStore };
        } else {
            throw new Error(response.data.message || 'فشل التسجيل');
        }
    } catch (error) {
        console.error('API Registration error:', error);
        const message = error.response?.data?.message || error.message || 'فشل التسجيل';
        throw new Error(message);
    }
}

/**
 * Logs out the current user.
 */
export function logout() {
    try { sessionStorage.removeItem('onlypart_user'); } catch {}
    // No API call needed for logout if using JWT and client-side token invalidation
}

/**
 * Checks if the current user is a trader.
 * @returns {boolean} - True if the user is a trader, false otherwise.
 */
export function isTrader() {
    const user = loadUserFromStorage();
    return user && user.role === 'trader' && user.traderStatus === 'approved';
}

/**
 * Gets the current user's role.
 * @returns {string|null} - The user's role (client, trader, admin) or null if not logged in.
 */
export function getUserRole() {
    const user = loadUserFromStorage();
    return user ? user.role : null;
}

// Other functions like register, isUserTrader, etc. would be refactored similarly.
