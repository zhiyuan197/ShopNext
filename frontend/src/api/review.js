import api from './index';

export const getReviews = (productId, params) => api.get(`/reviews/products/${productId}`, { params });
export const createReview = (productId, data) => api.post(`/reviews/products/${productId}`, data);
