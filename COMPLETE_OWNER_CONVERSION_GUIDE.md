# Complete Restaurant Owner System - Conversion Guide

## ⚠️ IMPORTANT: This is a Major Architectural Change

Converting from Admin to Restaurant Owner system requires changes across:
- Backend: Authentication, Database, API endpoints
- Frontend: 15+ files need modification
- Routes: URL structure changes
- Data Model: Restaurant ownership linkage

## Estimated Time: 4-6 hours of development

---

## Decision Point

Before proceeding, you need to decide:

### Option 1: Keep Admin + Add Owner System (Recommended)
- **Pros**: 
  - Platform admin can manage everything
  - Restaurant owners manage their own restaurants
  - Better separation of concerns
  - Easier to implement incrementally
- **Cons**: 
  - More code to maintain
  - Two separate portals

### Option 2: Convert Admin to Owner System
- **Pros**:
  - Simpler architecture
  - Single management portal
- **Cons**:
  - Loses platform-level management
  - No way to manage multiple restaurants centrally
  - Harder to scale

---

## Recommended Approach: Keep Admin + Add Owner

I recommend keeping the admin system and adding a separate owner system because:

1. **Platform Management**: You still need someone to manage the platform
2. **Scalability**: Easier to add features later
3. **Flexibility**: Admin can help owners if needed
4. **Security**: Better separation of privileges

---

## Implementation Plan (Option 1 - Recommended)

### Phase 1: Backend - Add Owner Authentication

#### 1.1 Create Owner Signup Endpoint
**File**: `restaurant-service/src/main/java/com/fooddelivery/restaurant/controller/RestaurantController.java`

```java
@PostMapping("/owner/register")
public OwnerRegistrationResponse registerOwner(@RequestBody OwnerRegistrationRequest request) {
    // 1. Create user in user-service (via Feign client)
    // 2. Create restaurant with ownerId
    // 3. Return token + restaurant info
}
```

#### 1.2 Update Restaurant Entity
**File**: `restaurant-service/src/main/java/com/fooddelivery/restaurant/entity/Restaurant.java`

Add:
```java
@Column(name = "owner_id")
private Long ownerId;

@Column(name = "owner_email")
private String ownerEmail;
```

#### 1.3 Add Owner Login Endpoint
Returns: `{ token, user, restaurantId, restaurantName }`

### Phase 2: Frontend - Create Owner Portal

#### 2.1 Create New Files (Copy from admin)
```
frontend/src/
├── context/
│   └── OwnerAuthContext.jsx (copy from AdminAuthContext)
├── services/
│   └── ownerApi.js (copy from adminApi)
├── components/
│   └── OwnerProtectedRoute.jsx (copy from AdminProtectedRoute)
└── pages/owner/
    ├── OwnerLogin.jsx
    ├── OwnerSignup.jsx
    └── OwnerDashboard.jsx
```

#### 2.2 Key Differences from Admin
- Store `restaurantId` in context
- Filter all API calls by `restaurantId`
- Show single restaurant (not list)
- Show only own orders
- Show only own revenue

### Phase 3: Update Routes

#### 3.1 Add Owner Routes to App.jsx
```javascript
// Owner Routes
<Route path="/owner/login" element={<OwnerLogin />} />
<Route path="/owner/signup" element={<OwnerSignup />} />
<Route path="/owner/dashboard" element={
  <OwnerProtectedRoute>
    <OwnerDashboard />
  </OwnerProtectedRoute>
} />
```

#### 3.2 Update Home Page
Add "Restaurant Owner Portal" button

---

## Quick Implementation (Simplified Version)

If you want to implement this quickly, here's a simplified approach:

### Step 1: Modify Admin to Work as Owner

**Changes Needed:**
1. Add restaurantId selection on admin login
2. Filter dashboard by selected restaurantId
3. Hide "Add Restaurant" button
4. Filter orders by restaurantId

**Files to Modify:**
- `AdminAuthContext.jsx` - Add restaurantId state
- `AdminDashboard.jsx` - Add restaurant selector dropdown
- `adminApi.js` - Add restaurantId to order queries

### Step 2: Add Restaurant Selection

In `AdminDashboard.jsx`, add at top:
```javascript
const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);

// Filter all data by selectedRestaurantId
const filteredOrders = orders.filter(o => o.restaurantId === selectedRestaurantId);
```

---

## What I Can Do Right Now

Given the scope, I can:

### A) Create Complete Owner System (4-6 hours of changes)
- Create all new files
- Update backend
- Test thoroughly
- **Recommended if you have time**

### B) Quick Modification (30 minutes)
- Add restaurant filter to existing admin
- Owner selects their restaurant on login
- **Good for quick testing**

### C) Provide Detailed Code (What I'll do now)
- Give you exact code for key files
- You implement step by step
- **Best for learning**

---

## Let's Start with Option C

I'll provide you with the exact code for the most critical files. You can implement them one by one.

### File 1: OwnerAuthContext.jsx

Create: `frontend/src/context/OwnerAuthContext.jsx`

```javascript
import { createContext, useContext, useState, useEffect } from 'react';
import { ownerAuthService } from '../services/ownerApi';
import toast from 'react-hot-toast';

const OwnerAuthContext = createContext(null);

export function OwnerAuthProvider({ children }) {
  const [owner, setOwner] = useState(null);
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedOwner = localStorage.getItem('owner');
    const token = localStorage.getItem('ownerToken');
    const resId = localStorage.getItem('restaurantId');
    const resName = localStorage.getItem('restaurantName');
    
    if (storedOwner && token && resId) {
      setOwner(JSON.parse(storedOwner));
      setRestaurantId(parseInt(resId));
      setRestaurantName(resName);
    }
    setLoading(false);
  }, []);

  const signup = async (ownerData) => {
    try {
      // ownerData includes: fullName, email, phone, password, restaurantName, restaurantAddress
      const response = await ownerAuthService.signup(ownerData);
      toast.success('Restaurant registered successfully! Please login.');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const login = async (credentials) => {
    try {
      const response = await ownerAuthService.login(credentials);
      const { token, user, restaurantId: resId, restaurantName: resName } = response.data;
      
      localStorage.setItem('ownerToken', token);
      localStorage.setItem('owner', JSON.stringify(user));
      localStorage.setItem('restaurantId', resId.toString());
      localStorage.setItem('restaurantName', resName);
      
      setOwner(user);
      setRestaurantId(resId);
      setRestaurantName(resName);
      
      toast.success(`Welcome back, ${resName}!`);
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = () => {
    localStorage.removeItem('ownerToken');
    localStorage.removeItem('owner');
    localStorage.removeItem('restaurantId');
    localStorage.removeItem('restaurantName');
    setOwner(null);
    setRestaurantId(null);
    setRestaurantName(null);
    toast.success('Logged out successfully');
  };

  const isAuthenticated = () => {
    return !!owner && !!restaurantId && !!localStorage.getItem('ownerToken');
  };

  const value = {
    owner,
    restaurantId,
    restaurantName,
    loading,
    signup,
    login,
    logout,
    isAuthenticated,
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
```

### File 2: ownerApi.js

Create: `frontend/src/services/ownerApi.js`

```javascript
import axios from 'axios';

const API_BASE_URL = '/api';

const ownerApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add owner token to requests
ownerApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('ownerToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Handle auth errors
ownerApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/owner')) {
      localStorage.removeItem('ownerToken');
      localStorage.removeItem('owner');
      localStorage.removeItem('restaurantId');
      localStorage.removeItem('restaurantName');
      window.location.href = '/owner/login';
    }
    return Promise.reject(error);
  }
);

// Owner Auth Services
export const ownerAuthService = {
  signup: (data) => ownerApi.post('/owner/register', data),
  login: (data) => ownerApi.post('/auth/login', data),
};

// Owner Restaurant Services
export const ownerRestaurantService = {
  getMyRestaurant: () => {
    const restaurantId = localStorage.getItem('restaurantId');
    return ownerApi.get(`/restaurants/${restaurantId}`);
  },
  updateMyRestaurant: (data) => {
    const restaurantId = localStorage.getItem('restaurantId');
    return ownerApi.put(`/restaurants/${restaurantId}`, data);
  },
  toggleMyRestaurant: () => {
    const restaurantId = localStorage.getItem('restaurantId');
    const isActive = true; // Get from current state
    return ownerApi.put(`/restaurants/${restaurantId}/${isActive ? 'disable' : 'enable'}`);
  },
};

// Owner Menu Services
export const ownerMenuService = {
  getMyMenus: () => {
    const restaurantId = localStorage.getItem('restaurantId');
    return ownerApi.get(`/menus/${restaurantId}`);
  },
  addMenuItem: (data) => {
    const restaurantId = localStorage.getItem('restaurantId');
    return ownerApi.post(`/menus/${restaurantId}`, data);
  },
  toggleMenuItem: (menuItemId, isAvailable) => {
    return ownerApi.put(`/menus/item/${menuItemId}/${isAvailable ? 'disable' : 'enable'}`);
  },
  deleteMenuItem: (menuItemId) => {
    return ownerApi.delete(`/menus/item/${menuItemId}`);
  },
};

// Owner Order Services
export const ownerOrderService = {
  getMyOrders: () => {
    const restaurantId = localStorage.getItem('restaurantId');
    return ownerApi.get(`/orders/restaurant/${restaurantId}`);
  },
  confirmOrder: (orderId) => {
    return ownerApi.put(`/orders/${orderId}/status`, { status: 'CONFIRMED' });
  },
  updateOrderStatus: (orderId, status) => {
    return ownerApi.put(`/orders/${orderId}/status`, { status });
  },
  cancelOrder: (orderId) => {
    return ownerApi.delete(`/orders/${orderId}`);
  },
};

export { ownerApi };
```

---

## Next Steps

1. **Create the files above**
2. **Copy and modify admin pages** for owner
3. **Update App.jsx** with owner routes
4. **Test the flow**

Would you like me to:
1. Continue with more files (OwnerDashboard, OwnerLogin, etc.)?
2. Provide backend code for owner registration?
3. Create a simpler quick-fix version?

Please let me know how you'd like to proceed!
