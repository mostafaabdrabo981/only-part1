import * as StorageService from './StorageService';
import * as ApiService from './ApiService'; // Assuming ApiService will also be refactored or is usable.

// --- Private Helper Functions ---

function getProductsFromStorage() {
    try {
        const data = StorageService.get('products');
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error('Error loading products from storage:', error);
        return [];
    }
}

function saveProductsToStorage(products) {
    StorageService.set('products', JSON.stringify(products));
}

// NOTE: removed sample fallback products — do not show fake products when API/db is empty.

// --- Public API ---

/**
 * Loads products from the API, with a fallback to local storage.
 * @returns {Promise<Array>} - An array of products.
 */
export async function loadProducts() {
    try {
        const apiProducts = await ApiService.fetchProducts();
        if (apiProducts && apiProducts.length > 0) {
            const activeProducts = apiProducts.map(p => ({
                id: p._id || p.id,
                name: p.name || p.title,
                price: p.price,
                description: p.description,
                image: p.mainImage || (p.images && p.images[0]) || p.image,
                category: p.category,
                status: p.status || 'active',
                // include trader info so frontend can link to seller pages
                traderId: (p.traderId && (p.traderId._id || p.traderId.id)) || p.traderId || (p.sellerId || null),
                seller: (p.traderId && (p.traderId.name || p.traderId.storeName)) || p.seller || p.vendor || null,
                // include rating if provided by API (average stored under rating.average or averageRating)
                rating: (p.rating && typeof p.rating.average === 'number') ? p.rating.average : (typeof p.averageRating === 'number' ? p.averageRating : null)
            })).filter(p => p.status === 'active');
            // Do not persist products to localStorage in backend-driven mode
            // saveProductsToStorage(activeProducts);
            return activeProducts;
        }
    } catch (error) {
        console.error('Error fetching products from API, falling back to storage:', error);
    }

    const localProducts = getProductsFromStorage();
    if (localProducts.length > 0) {
        return localProducts.filter(p => p.status === 'active');
    }

    // If API and local storage have no products, return an empty array so the UI
    // doesn't display placeholder/fake products.
    return [];
}

/**
 * Gets a single product by its ID.
 * @param {string|number} productId - The ID of the product.
 * @returns {Promise<Object|null>} - The product object or null if not found.
 */
export async function getProduct(productId) {
    try {
        const product = await ApiService.fetchProduct(productId);
        if (product) {
            const prod = product._id ? product : (product.data?.product ? product.data.product : product);
            return {
                id: prod._id || prod.id,
                name: prod.name || prod.title,
                price: prod.price,
                description: prod.description,
                image: prod.mainImage || (prod.images && prod.images[0]) || prod.image,
                category: prod.category,
                status: prod.status || 'active',
                // New fields: seller and rating extracted from backend shapes
                seller: (prod.traderId && (prod.traderId.name || prod.traderId.storeName)) || prod.seller || prod.vendor || null,
                rating: (typeof prod.averageRating === 'number' && !isNaN(prod.averageRating)) ? prod.averageRating : ((prod.rating && typeof prod.rating.average === 'number') ? prod.rating.average : (typeof prod.rating === 'number' ? prod.rating : null))
            };
        }
    } catch (error) {
        console.error(`Error fetching product ${productId} from API, falling back to storage:`, error);
    }

    const localProducts = getProductsFromStorage();
    return localProducts.find(p => p.id == productId) || null;
}