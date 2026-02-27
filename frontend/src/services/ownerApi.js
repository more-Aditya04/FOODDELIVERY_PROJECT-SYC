import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance for owner
const ownerApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add owner auth token
const addOwnerAuthToken = (config) => {
  const token = localStorage.getItem('ownerToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

ownerApi.interceptors.request.use(addOwnerAuthToken, (error) => Promise.reject(error));

// Response interceptor to handle errors
const handleResponseError = (error) => {
  if (error.response?.status === 401 && window.location.pathname.startsWith('/owner')) {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('owner');
    localStorage.removeItem('ownerRestaurantIds');
    window.location.href = '/owner/login';
  }
  return Promise.reject(error);
};

ownerApi.interceptors.response.use((response) => response, handleResponseError);

// ================== OWNER AUTH SERVICES ==================
export const ownerAuthService = {
  // Using user auth endpoints for owner
  signup: async (data) => {
    // First create the owner account
    const signupResponse = await ownerApi.post('/auth/signup', data);
    
    // Then create the first restaurant if restaurant data is provided
    if (data.restaurantName && data.restaurantAddress) {
      try {
        const randomImageId = Math.floor(Math.random() * 1000);
        const restaurantData = {
          name: data.restaurantName,
          address: data.restaurantAddress,
          imageUrl: `https://source.unsplash.com/800x600/?restaurant,food&sig=${randomImageId}`,
          ownerId: signupResponse.data.id // Set the owner ID
        };
        
        const restaurantResponse = await ownerApi.post('/restaurants', restaurantData, {
          headers: {
            Authorization: `Bearer ${signupResponse.data.token}`,
            'X-Owner-Id': signupResponse.data.id // Send owner ID in header too
          }
        });
        
        console.log('Restaurant created with ID:', restaurantResponse.data.id);
        console.log('Owner ID:', signupResponse.data.id);
        
        // Add restaurant ID to response
        signupResponse.data.restaurantIds = [restaurantResponse.data.id];
      } catch (error) {
        console.error('Failed to create restaurant during signup:', error);
        signupResponse.data.restaurantIds = [];
      }
    }
    
    return signupResponse;
  },
  login: (data) => ownerApi.post('/auth/login', data),
};

// ================== OWNER RESTAURANT SERVICES ==================
export const ownerRestaurantService = {
  // Get only owner's restaurants
  getOwnerRestaurants: () => {
    const restaurantIds = JSON.parse(localStorage.getItem('ownerRestaurantIds') || '[]');
    
    console.log('=== FETCHING OWNER RESTAURANTS ===');
    console.log('Restaurant IDs:', restaurantIds);
    
    if (restaurantIds.length === 0) {
      console.log('No restaurant IDs found, returning empty array');
      return Promise.resolve({ data: [] });
    }
    
    return ownerApi.get('/restaurants').then(response => {
      // Filter to only owner's restaurants
      const allRestaurants = response.data;
      const ownerRestaurants = allRestaurants.filter(r => restaurantIds.includes(r.id));
      
      console.log('All restaurants:', allRestaurants.length);
      console.log('Owner restaurants:', ownerRestaurants.length);
      
      return { ...response, data: ownerRestaurants };
    });
  },
  getById: (id) => ownerApi.get(`/restaurants/${id}`),
  create: (data) => {
    const owner = JSON.parse(localStorage.getItem('owner') || '{}');
    const ownerId = owner.id;
    
    console.log('=== CREATING RESTAURANT ===');
    console.log('Owner ID:', ownerId);
    console.log('Restaurant data:', data);
    
    return ownerApi.post('/restaurants', data, {
      headers: {
        'X-Owner-Id': ownerId
      }
    });
  },
  register: (data) => {
    const owner = JSON.parse(localStorage.getItem('owner') || '{}');
    const ownerId = owner.id;
    
    return ownerApi.post('/restaurants/register', data, {
      headers: {
        'X-Owner-Id': ownerId
      }
    });
  },
  disable: (id) => ownerApi.put(`/restaurants/${id}/disable`),
  enable: (id) => ownerApi.put(`/restaurants/${id}/enable`),
  delete: (id) => ownerApi.delete(`/restaurants/${id}`),
};

// ================== OWNER MENU SERVICES ==================
export const ownerMenuService = {
  getByRestaurant: (restaurantId) => ownerApi.get(`/menus/${restaurantId}`),
  getItem: (menuItemId) => ownerApi.get(`/menus/item/${menuItemId}`),
  addItem: (restaurantId, data) => ownerApi.post(`/menus/${restaurantId}`, data),
  disableItem: (menuItemId) => ownerApi.put(`/menus/item/${menuItemId}/disable`),
  enableItem: (menuItemId) => ownerApi.put(`/menus/item/${menuItemId}/enable`),
  deleteItem: (menuItemId) => ownerApi.delete(`/menus/item/${menuItemId}`),
};

// ================== OWNER ORDER SERVICES ==================
export const ownerOrderService = {
  // Get only orders for owner's restaurants
  getOwnerOrders: async () => {
    const restaurantIds = JSON.parse(localStorage.getItem('ownerRestaurantIds') || '[]');
    
    console.log('=== FETCHING OWNER ORDERS ===');
    console.log('Restaurant IDs:', restaurantIds);
    
    if (restaurantIds.length === 0) {
      console.log('No restaurant IDs found, returning empty array');
      return { data: [] };
    }
    
    try {
      // Fetch orders for each restaurant and combine them
      const orderPromises = restaurantIds.map(restaurantId => 
        ownerApi.get(`/orders/restaurant/${restaurantId}`)
          .then(response => response.data)
          .catch(error => {
            console.error(`Failed to fetch orders for restaurant ${restaurantId}:`, error);
            return [];
          })
      );
      
      const ordersArrays = await Promise.all(orderPromises);
      const allOrders = ordersArrays.flat();
      
      console.log('Total orders fetched:', allOrders.length);
      console.log('Orders:', allOrders);
      
      return { data: allOrders };
    } catch (error) {
      console.error('Error fetching owner orders:', error);
      return { data: [] };
    }
  },
  getOrderById: (orderId) => ownerApi.get(`/orders/${orderId}`),
  confirmOrder: (orderId) => ownerApi.put(`/orders/${orderId}/status`, { status: 'CONFIRMED' }),
  updateOrderStatus: (orderId, status) => ownerApi.put(`/orders/${orderId}/status`, { status }),
  cancelOrder: (orderId) => ownerApi.delete(`/orders/${orderId}`),
};

export { ownerApi };
