import { request } from './ApiService';
import * as ProductService from './ProductService'; // Keep ProductService for product details if needed

// No longer directly interacting with StorageService for cart, but through API

/**
 * Fetches the user's cart from the backend.
 * @returns {Promise<Array>} - An array of cart items.
 */
export async function getCartItems() {
    try {
        const response = await request('/cart', { withCredentials: true });
        if (response.success && response.data && response.data.items) {
            // Map backend product data to frontend expected shape
            return response.data.items.map(item => ({
                id: item.productId._id || item.productId.id,
                name: item.productId.name || item.productId.title,
                description: item.productId.description,
                price: item.price,
                image: item.productId.mainImage || (item.productId.images && item.productId.images[0]) || item.productId.image,
                quantity: item.quantity,
            }));
        }
        return [];
    } catch (error) {
        console.error('Error fetching cart items from API:', error);
        return [];
    }
}

/**
 * Adds a product to the cart by its ID or updates its quantity.
 * @param {string|number} productId - The ID of the product to add.
 * @param {number} quantity - The quantity to add (defaults to 1).
 * @returns {Promise<boolean>} - True if the product was added/updated, false otherwise.
 */
export async function addToCart(productId, quantity = 1) {
    try {
        const response = await request('/cart/add', {
            method: 'POST',
            body: { productId, quantity }
        });
        // ensure auth requests include cookies
        return response.success;
    } catch (error) {
        console.error(`Error adding product ${productId} to cart via API:`, error);
        return false;
    }
}

/**
 * Removes a product from the cart.
 * @param {string|number} productId - The ID of the product to remove.
 * @returns {Promise<boolean>} - True if the product was removed, false otherwise.
 */
export async function removeFromCart(productId) {
    try {
        const response = await request(`/cart/remove/${productId}`, {
            method: 'DELETE'
        });
        return response.success;
    } catch (error) {
        console.error(`Error removing product ${productId} from cart via API:`, error);
        return false;
    }
}

/**
 * Updates the quantity of a product in the cart.
 * @param {string|number} productId - The ID of the product to update.
 * @param {number} quantity - The new quantity.
 * @returns {Promise<boolean>} - True if the quantity was updated, false otherwise.
 */
export async function updateQuantity(productId, quantity) {
    try {
        const response = await request(`/cart/update/${productId}`, {
            method: 'PUT',
            body: { quantity }
        });
        return response.success;
    } catch (error) {
        console.error(`Error updating product ${productId} quantity in cart via API:`, error);
        return false;
    }
}

/**
 * Clears the entire cart.
 * @returns {Promise<boolean>} - True if the cart was cleared, false otherwise.
 */
export async function clearCart() {
    try {
        const response = await request('/cart/clear', {
            method: 'DELETE'
        });
        return response.success;
    } catch (error) {
        console.error('Error clearing cart via API:', error);
        return false;
    }
}

/**
 * Gets the total number of items in the cart (sum of quantities).
 * @returns {Promise<number>} - The total number of items.
 */
export async function getCartItemCount() {
    try {
        const response = await request('/cart');
        if (response.success && response.data && response.data.totalQuantity !== undefined) {
            return response.data.totalQuantity;
        }
        return 0;
    } catch (error) {
        console.error('Error fetching cart item count from API:', error);
        return 0;
    }
}