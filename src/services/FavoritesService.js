import { request } from './ApiService';
import * as ProductService from './ProductService'; // Keep ProductService for product details if needed

// No longer directly interacting with StorageService for favorites, but through API

/**
 * Fetches the user's favorite items from the backend.
 * @returns {Promise<Array>} - An array of favorite items.
 */
export async function getFavoriteItems() {
    try {
        const response = await request('/favorites', { withCredentials: true });
        if (response.success && Array.isArray(response.data)) {
            // Map backend product data to frontend expected shape
            return response.data.map(item => ({
                id: item.productId._id || item.productId.id,
                name: item.productId.name || item.productId.title,
                description: item.productId.description,
                price: item.productId.price,
                image: item.productId.mainImage || (item.productId.images && item.productId.images[0]) || item.productId.image,
                // other fields as needed
            }));
        }
        return [];
    } catch (error) {
        console.error('Error fetching favorite items from API:', error);
        return [];
    }
}

/**
 * Adds a product to favorites.
 * @param {string|number} productId - The ID of the product to add.
 * @returns {Promise<boolean>} - True if the product was added, false otherwise.
 */
export async function addToFavorites(productId) {
    try {
        const response = await request('/favorites/add', {
            method: 'POST',
            body: { productId }
        });
        return response.success;
    } catch (error) {
        console.error(`Error adding product ${productId} to favorites via API:`, error);
        return false;
    }
}

/**
 * Removes a product from favorites.
 * @param {string|number} productId - The ID of the product to remove.
 * @returns {Promise<boolean>} - True if the product was removed, false otherwise.
 */
export async function removeFromFavorites(productId) {
    try {
        const response = await request(`/favorites/remove/${productId}`, {
            method: 'DELETE'
        });
        return response.success;
    } catch (error) {
        console.error(`Error removing product ${productId} from favorites via API:`, error);
        return false;
    }
}

/**
 * Checks if a product is in the user's favorites.
 * @param {string|number} productId - The ID of the product to check.
 * @returns {Promise<boolean>} - True if the product is a favorite, false otherwise.
 */
export async function isFavorite(productId) {
    try {
        const response = await request(`/favorites/check/${productId}`);
        return response.success && response.isFavorite;
    } catch (error) {
        console.error(`Error checking product ${productId} in favorites via API:`, error);
        return false;
    }
}

/**
 * Toggles a product's favorite status.
 * @param {string|number} productId - The ID of the product.
 * @returns {Promise<boolean>} - True if the status was toggled successfully, false otherwise.
 */
export async function toggleFavorite(productId) {
    try {
        const favoriteStatus = await isFavorite(productId);
        if (favoriteStatus) {
            return await removeFromFavorites(productId);
        } else {
            return await addToFavorites(productId);
        }
    } catch (error) {
        console.error(`Error toggling favorite status for product ${productId}:`, error);
        return false;
    }
}