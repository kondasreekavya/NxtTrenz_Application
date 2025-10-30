const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Helper method to get headers with auth token
  getHeaders() {
    const token = this.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  // Get JWT token from localStorage
  getToken() {
    return localStorage.getItem('token');
  }

  // Generic fetch method
  async fetch(url, options = {}) {
    const response = await fetch(`${this.baseURL}${url}`, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(errorData.message || 'Request failed');
    }

    return response.json();
  }

  // Auth API
  async login(credentials) {
    return this.fetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async register(userData) {
    return this.fetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async getProfile() {
    return this.fetch('/auth/profile');
  }

  async updateProfile(userData) {
    return this.fetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
  }

  // Products API
  async getProducts(params = {}) {
    const qp = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        const str = String(value).trim();
        if (str !== '' && str !== 'undefined' && str !== 'null') {
          qp.append(key, str);
        }
      }
    });
    const queryString = qp.toString();
    const url = queryString ? `/products?${queryString}` : '/products';
    return this.fetch(url);
  }

  async getPrimeDeals() {
    return this.fetch('/products/prime-deals');
  }

  async getProduct(id) {
    return this.fetch(`/products/${id}`);
  }

  // Cart API
  async getCart() {
    return this.fetch('/cart');
  }

  async addToCart(productId, quantity = 1) {
    return this.fetch('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity })
    });
  }

  async updateCartItem(cartItemId, quantity) {
    return this.fetch(`/cart/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
  }

  async removeFromCart(cartItemId) {
    return this.fetch(`/cart/${cartItemId}`, {
      method: 'DELETE'
    });
  }

  async clearCart() {
    return this.fetch('/cart', {
      method: 'DELETE'
    });
  }

  async getCartCount() {
    return this.fetch('/cart/count');
  }

  // Orders API
  async createOrder(orderData) {
    return this.fetch('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  }

  async getMyOrders(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(`/orders/my-orders?${queryString}`);
  }

  async getOrder(orderId) {
    return this.fetch(`/orders/${orderId}`);
  }

  async cancelOrder(orderId) {
    return this.fetch(`/orders/${orderId}/cancel`, {
      method: 'PUT'
    });
  }

  // Reviews API
  async getProductReviews(productId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(`/reviews/product/${productId}?${queryString}`);
  }

  async createReview(reviewData) {
    return this.fetch('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  }

  async updateReview(reviewId, reviewData) {
    return this.fetch(`/reviews/${reviewId}`, {
      method: 'PUT',
      body: JSON.stringify(reviewData)
    });
  }

  async deleteReview(reviewId) {
    return this.fetch(`/reviews/${reviewId}`, {
      method: 'DELETE'
    });
  }

  async getMyReviews(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(`/reviews/user/my-reviews?${queryString}`);
  }
}

const apiService = new ApiService();
export default apiService;
