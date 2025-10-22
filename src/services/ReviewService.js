import * as ApiService from './ApiService';

export async function fetchReviews(productId) {
    try {
        const res = await ApiService.request(`/products/${productId}/reviews`);
        return res?.data?.reviews || [];
    } catch (e) {
        console.error('Error fetching reviews:', e);
        return [];
    }
}

export async function postReview(productId, { rating, comment }) {
    try {
        const res = await ApiService.request(`/products/${productId}/reviews`, { method: 'POST', body: { rating, comment } });
        return res;
    } catch (e) {
        console.error('Error posting review:', e);
        // Provide a clearer message for missing endpoint (404)
        if (e && e.status === 404) {
            throw new Error('الخادم لا يوفر نقطة النهاية لإرسال التقييمات (404). يرجى تحديث الباك-إند ونشره.');
        }
        throw e;
    }
}


