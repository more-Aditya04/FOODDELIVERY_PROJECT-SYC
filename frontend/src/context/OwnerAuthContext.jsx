import { createContext, useContext, useState, useEffect } from 'react';
import { ownerAuthService } from '../services/ownerApi';
import toast from 'react-hot-toast';
import axios from 'axios';

const OwnerAuthContext = createContext(null);

export function OwnerAuthProvider({ children }) {
  const [owner, setOwner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restaurantIds, setRestaurantIds] = useState([]);

  useEffect(() => {
    // Check for stored owner on mount
    const storedOwner = localStorage.getItem('owner');
    const token = localStorage.getItem('ownerToken');
    const storedRestaurantIds = localStorage.getItem('ownerRestaurantIds');
    
    if (storedOwner && token) {
      setOwner(JSON.parse(storedOwner));
      if (storedRestaurantIds) {
        setRestaurantIds(JSON.parse(storedRestaurantIds));
      }
    }
    setLoading(false);
  }, []);

  // Helper function to sync restaurant IDs from backend
  const syncRestaurantIds = async (token, ownerId) => {
    try {
      console.log('=== SYNCING RESTAURANT IDS ===');
      console.log('Owner ID:', ownerId);
      
      // Fetch restaurants owned by this owner from backend
      const response = await axios.get(`/api/restaurants/owner/${ownerId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const ownerRestaurants = response.data;
      console.log('Restaurants from backend:', ownerRestaurants);
      
      const restaurantIds = ownerRestaurants.map(r => r.id);
      console.log('Restaurant IDs:', restaurantIds);
      
      localStorage.setItem('ownerRestaurantIds', JSON.stringify(restaurantIds));
      setRestaurantIds(restaurantIds);
      
      return restaurantIds;
    } catch (error) {
      console.error('Failed to sync restaurant IDs:', error);
      // If endpoint doesn't exist or fails, return empty array
      localStorage.setItem('ownerRestaurantIds', JSON.stringify([]));
      setRestaurantIds([]);
      return [];
    }
  };

  const signup = async (ownerData) => {
    try {
      const response = await ownerAuthService.signup(ownerData);
      const { token, restaurantIds: resIds, id, ...ownerInfo } = response.data;
      
      console.log('=== OWNER SIGNUP DEBUG ===');
      console.log('Owner ID:', id);
      console.log('Response restaurantIds:', resIds);
      
      localStorage.setItem('ownerToken', token);
      localStorage.setItem('owner', JSON.stringify({ id, ...ownerInfo }));
      
      // Sync restaurant IDs from backend using owner ID
      await syncRestaurantIds(token, id);
      
      setOwner({ id, ...ownerInfo });
      
      console.log('Final restaurant IDs:', localStorage.getItem('ownerRestaurantIds'));
      
      toast.success('Restaurant owner account created successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const login = async (credentials) => {
    try {
      console.log('Owner login attempt with:', credentials);
      // Convert email to emailOrPhone format for backend
      const loginData = {
        emailOrPhone: credentials.email,
        password: credentials.password
      };
      const response = await ownerAuthService.login(loginData);
      console.log('Owner login response:', response);
      const { token, id, ...ownerInfo } = response.data;
      
      localStorage.setItem('ownerToken', token);
      localStorage.setItem('owner', JSON.stringify({ id, ...ownerInfo }));
      setOwner({ id, ...ownerInfo });
      
      // Sync restaurant IDs from backend using owner ID
      await syncRestaurantIds(token, id);
      
      toast.success('Welcome back, Restaurant Owner!');
      return { success: true };
    } catch (error) {
      console.error('Owner login error:', error);
      const message = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('owner');
    localStorage.removeItem('ownerRestaurantIds');
    setOwner(null);
    setRestaurantIds([]);
    toast.success('Logged out successfully');
  };

  const isAuthenticated = () => {
    return !!owner && !!localStorage.getItem('ownerToken');
  };

  const addRestaurantId = (restaurantId) => {
    const updatedIds = [...restaurantIds, restaurantId];
    setRestaurantIds(updatedIds);
    localStorage.setItem('ownerRestaurantIds', JSON.stringify(updatedIds));
  };

  const value = {
    owner,
    loading,
    restaurantIds,
    signup,
    login,
    logout,
    isAuthenticated,
    addRestaurantId,
    syncRestaurantIds,
  };

  return (
    <OwnerAuthContext.Provider value={value}>
      {children}
    </OwnerAuthContext.Provider>
  );
}

export function useOwnerAuth() {
  const context = useContext(OwnerAuthContext);
  if (!context) {
    throw new Error('useOwnerAuth must be used within an OwnerAuthProvider');
  }
  return context;
}
