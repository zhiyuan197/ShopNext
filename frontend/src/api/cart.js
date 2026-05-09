import api from './index';

export const getCart = () => api.get('/cart');
export const addToCart = (productId, quantity) => api.post('/cart/items', { productId, quantity });
export const updateCartItem = (itemId, quantity) => api.put(`/cart/items/${itemId}`, { quantity });
export const removeCartItem = (itemId) => api.delete(`/cart/items/${itemId}`);
