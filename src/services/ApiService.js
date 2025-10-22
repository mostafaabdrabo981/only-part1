import * as StorageService from './StorageService';
// Prefer explicit VITE_API_BASE_URL when provided. Fall back to Vite dev proxy when not set.
const DEV_PROXY = '/api';
const ENV_API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const FORCE_PROXY = (import.meta.env.VITE_FORCE_PROXY === 'true');
const API_BASE = (FORCE_PROXY && import.meta.env.DEV)
  ? DEV_PROXY
  : (ENV_API_BASE ? ENV_API_BASE : (import.meta.env.DEV ? DEV_PROXY : 'https://only-part-production-ad68.up.railway.app/api'));
const timeout = Number(import.meta.env.VITE_API_TIMEOUT_MS || 30000);
const ENABLE_CSRF = (import.meta.env.VITE_ENABLE_CSRF === 'true');

/**
 * Make HTTP request with timeout and error handling
 * @param {string} endpoint - The API endpoint to fetch
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} - Response data
 */
export async function request(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        // Prefer server-managed authentication via HttpOnly cookies.
        // If caller wants to send a Bearer token directly, pass `options.token` or `options.headers.Authorization`.
        const isFormDataBody = options && options.body && (typeof FormData !== 'undefined') && (options.body instanceof FormData);
        const headers = {
            ...(isFormDataBody ? {} : { 'Content-Type': 'application/json' }),
            ...(options.headers || {})
        };

        // Authorization priority: options.headers.Authorization > options.token > StorageService user.token
        if (options.token && !headers.Authorization) headers.Authorization = `Bearer ${options.token}`;
        if (!headers.Authorization) {
            try {
                // prefer per-tab session token
                const sess = sessionStorage.getItem('onlypart_user');
                if (sess) {
                    const parsedSess = JSON.parse(sess);
                    const tokSess = parsedSess?.token || parsedSess?.accessToken || null;
                    if (tokSess) { headers.Authorization = `Bearer ${tokSess}`; }
                }
            } catch (e) {}

            if (!headers.Authorization) {
                try {
                    const stored = StorageService.get('user');
                    if (stored) {
                        const parsed = JSON.parse(stored);
                        const tok = parsed?.token || parsed?.accessToken || null;
                        if (tok) headers.Authorization = `Bearer ${tok}`;
                    }
                } catch (e) {
                    // ignore parsing errors
                }
            }
        }

        // Diagnostic: determine which Authorization will be used
        const resolvedAuth = headers.Authorization || null;

        const cfg = {
            ...options,
            headers,
            signal: controller.signal,
            // send cookies ONLY if caller requests it (prevents CORS issues on public GETs)
            credentials: options.withCredentials ? 'include' : 'same-origin',
            mode: 'cors'
        };

        try {
            // mask token for logs
            const masked = resolvedAuth ? (resolvedAuth.slice(0, 10) + '...[masked]') : null;
            console.debug('[ApiService] API_BASE=', API_BASE, 'endpoint=', endpoint, 'method=', (cfg.method || options.method || 'get'), 'Authorization=', masked);
        } catch (e) {}

        // For mutating requests, ensure we include a CSRF token header if not provided.
        const method = (cfg.method || 'get').toLowerCase();
        const mutating = ['post','put','delete','patch'];
        if (ENABLE_CSRF && mutating.includes(method) && !headers['x-csrf-token'] && !headers['X-CSRF-Token']) {
            try {
                const tokenRes = await fetch(`${API_BASE}/csrf/token`, { method: 'GET', credentials: 'include' });
                if (tokenRes.ok) {
                    const body = await tokenRes.json();
                    const csrfToken = body?.csrfToken;
                    if (csrfToken) {
                        cfg.headers = { ...cfg.headers, 'x-csrf-token': csrfToken };
                    }
                }
            } catch (e) {
                // ignore - server may have CSRF disabled
            }
        }

        if (cfg.body && typeof cfg.body === 'object' && !(cfg.body instanceof FormData)) {
            cfg.body = JSON.stringify(cfg.body);
        }

        // Retry GET requests once on network/timeout errors to tolerate slow backend
        const maxAttempts = (cfg.method || 'get').toLowerCase() === 'get' ? 2 : 1;
        let attempt = 0;
        let res = null;
        while (attempt < maxAttempts) {
            const controllerAttempt = new AbortController();
            const timeoutIdAttempt = setTimeout(() => controllerAttempt.abort(), timeout);
            try {
                // merge signal for this attempt
                const cfgAttempt = { ...cfg, signal: controllerAttempt.signal };
                res = await fetch(`${API_BASE}${endpoint}`, cfgAttempt);
                clearTimeout(timeoutIdAttempt);
                break; // success (may be non-ok but fetch succeeded)
            } catch (err) {
                clearTimeout(timeoutIdAttempt);
                attempt += 1;
                if (attempt >= maxAttempts) throw err;
                // small backoff before retry
                await new Promise(r => setTimeout(r, 350 * attempt));
            }
        }

        // If unauthorized, attempt refresh once and retry
        if (!res.ok) {
            if (res.status === 401) {
                try {
                    // Attempt to refresh access token using refresh cookie
                    const refreshOptions = { method: 'POST', credentials: 'include', mode: 'cors' };
                    if (ENABLE_CSRF) {
                        try {
                            const csrfRes = await fetch(`${API_BASE}/csrf/token`, { method: 'GET', credentials: 'include' });
                            if (csrfRes.ok) {
                                const csrfBody = await csrfRes.json();
                                const csrfToken = csrfBody?.csrfToken;
                                if (csrfToken) {
                                    refreshOptions.headers = { 'x-csrf-token': csrfToken };
                                }
                            }
                        } catch (e) {
                            // ignore - token route might be disabled
                        }
                    }
                    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, refreshOptions);
                    if (refreshRes.ok) {
                        const refreshBody = await refreshRes.json();
                        const newToken = refreshBody?.data?.accessToken || refreshBody?.data?.access || refreshBody?.accessToken || refreshBody?.data?.token || null;
                        if (newToken) {
                            // persist new token into sessionStorage / prefixed storage so ApiService picks it up next time
                            try {
                                const sess = sessionStorage.getItem('onlypart_user');
                                if (sess) {
                                    const parsed = JSON.parse(sess);
                                    parsed.token = newToken;
                                    sessionStorage.setItem('onlypart_user', JSON.stringify(parsed));
                                } else {
                                    const stored = StorageService.get('user');
                                    if (stored) {
                                        const parsed = JSON.parse(stored);
                                        parsed.token = newToken;
                                        StorageService.set('user', JSON.stringify(parsed));
                                        try { sessionStorage.setItem('onlypart_user', JSON.stringify(parsed)); } catch(e) {}
                                    }
                                }
                            } catch (e) {
                                // ignore storage errors
                            }

                            // retry original request with new token
                            const retryHeaders = { ...(cfg.headers || {}), Authorization: `Bearer ${newToken}` };
                            const retryCfg = { ...cfg, headers: retryHeaders };
                            const retryRes = await fetch(`${API_BASE}${endpoint}`, retryCfg);
                            if (!retryRes.ok) {
                                let errBody = null;
                                try { errBody = await retryRes.json(); } catch(_) { /* ignore */ }
                                const message = errBody?.message || errBody?.error || errBody || await retryRes.text().catch(() => `HTTP ${retryRes.status}`);
                                const err = new Error(typeof message === 'string' ? message : JSON.stringify(message));
                                err.status = retryRes.status;
                                throw err;
                            }
                            const contentType2 = retryRes.headers.get('content-type') || '';
                            if (contentType2.includes('application/json')) {
                                return await retryRes.json();
                            }
                            return null;
                        }
                    }
                } catch (e) {
                    // refresh failed — will fallthrough to original error handling below
                }
            }

            // try parse json error first
            let errBody = null;
            try { errBody = await res.json(); } catch(_) { /* ignore */ }
            const message = errBody?.message || errBody?.error || errBody || await res.text().catch(() => `HTTP ${res.status}`);
            const err = new Error(typeof message === 'string' ? message : JSON.stringify(message));
            err.status = res.status;
            throw err;
        }

        // Some endpoints return { success, data }, some return array directly
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
            try {
                return await res.json();
            } catch (jsonErr) {
                // diagnostic: log raw body to help identify broken JSON coming from server
                try {
                    const raw = await res.text();
                    console.error('[ApiService] Invalid JSON response from', `${API_BASE}${endpoint}`, 'raw body:', raw.slice ? raw.slice(0, 2000) : raw);
                } catch (e) {
                    console.error('[ApiService] Failed to read raw response body after JSON parse error', e);
                }
                throw jsonErr;
            }
        }

        return null;
    } catch (error) {
        clearTimeout(timeoutId);
        if (error.name === 'AbortError') throw new Error('Request timeout');
        throw error;
    }
}

/**
 * Fetch all products from API
 * @returns {Promise<Array>} - Array of products
 */
export async function fetchProducts() {
    try {
        const res = await request('/products');
        // normalize: support both array and { data: { products } } shapes
        if (Array.isArray(res)) return res;
        if (res && res.data && Array.isArray(res.data.products)) return res.data.products;
        if (res && res.products && Array.isArray(res.products)) return res.products;
        return [];
    } catch (e) {
        console.error('Error fetching products:', e);
        return [];
    }
}

/**
 * Fetch single product by ID
 * @param {string|number} productId - Product ID
 * @returns {Promise<Object|null>} - Product data or null
 */
export async function fetchProduct(productId) {
    try {
        const res = await request(`/products/${productId}`);
        if (!res) return null;
        return res.data?.product || res.product || res;
    } catch (e) {
        console.error(`Error fetching product ${productId}:`, e);
        return null;
    }
}