# Admin Panel Guide - Food Delivery System

## Overview

The Admin Panel allows administrators to manage restaurants and their menus through a user-friendly interface.

---

## Features

### 1. Admin Authentication
- **Sign Up**: Create a new admin account
- **Login**: Access the admin dashboard
- **Logout**: Securely log out from the system

### 2. Restaurant Management
- **Add Restaurant**: Create new restaurants with name and address
- **View Restaurants**: See all restaurants in a grid layout
- **Delete Restaurant**: Remove restaurants from the system
- **View Status**: See if restaurants are active or inactive

### 3. Menu Management
- **Add Menu Items**: Add food items to any restaurant
- **View Menu Items**: See all menu items for a specific restaurant
- **Delete Menu Items**: Remove menu items
- **Set Availability**: Mark items as available or unavailable
- **Set Pricing**: Define prices for each menu item

---

## Access URLs

### Frontend Routes
- **Admin Login**: `http://localhost:5173/admin/login`
- **Admin Signup**: `http://localhost:5173/admin/signup`
- **Admin Dashboard**: `http://localhost:5173/admin/dashboard`

### Backend API Endpoints (via Gateway)
- **Base URL**: `http://localhost:9090`
- **Restaurant Endpoints**: `/api/restaurants`
- **Menu Endpoints**: `/api/menus`

---

## How to Use

### Step 1: Create Admin Account

1. Navigate to `http://localhost:5173/admin/signup`
2. Fill in the registration form:
   - Restaurant Name
   - Email
   - Phone Number
   - Address
   - Password
   - Confirm Password
3. Click "Create Admin Account"
4. You'll be automatically logged in and redirected to the dashboard

### Step 2: Login (Existing Admin)

1. Navigate to `http://localhost:5173/admin/login`
2. Enter your email or phone
3. Enter your password
4. Click "Sign In"

### Step 3: Add a Restaurant

1. From the dashboard, click "Add Restaurant" button
2. Fill in the modal form:
   - Restaurant Name (e.g., "Pizza Palace")
   - Address (e.g., "123 Main St, City")
3. Click "Add Restaurant"
4. The restaurant will appear in the grid

### Step 4: Manage Menus

1. Click the "Menus" button on any restaurant card
2. In the menu modal:
   - **Add Menu Item**:
     - Enter item name (e.g., "Margherita Pizza")
     - Enter price (e.g., "12.99")
     - Check/uncheck "Available"
     - Click "Add Menu Item"
   - **View Menu Items**: All items are listed below the form
   - **Delete Menu Item**: Click the trash icon next to any item

### Step 5: Delete a Restaurant

1. Click the trash icon on any restaurant card
2. Confirm the deletion in the popup
3. The restaurant and all its menu items will be removed

---

## API Integration

### Admin Authentication

The admin panel uses the existing restaurant registration endpoint for signup:

```javascript
// Signup
POST /api/restaurants/register
{
  "name": "Restaurant Name",
  "email": "admin@example.com",
  "phone": "1234567890",
  "address": "123 Main St",
  "password": "password123"
}

// Login (uses regular auth endpoint)
POST /api/auth/login
{
  "emailOrPhone": "admin@example.com",
  "password": "password123"
}
```

### Restaurant Management

```javascript
// Get all restaurants
GET /api/restaurants

// Create restaurant
POST /api/restaurants
{
  "name": "Restaurant Name",
  "address": "123 Main St"
}

// Delete restaurant
DELETE /api/restaurants/{id}

// Disable restaurant
PUT /api/restaurants/{id}/disable
```

### Menu Management

```javascript
// Get restaurant menu
GET /api/menus/{restaurantId}

// Add menu item
POST /api/menus/{restaurantId}
{
  "name": "Menu Item Name",
  "price": 12.99,
  "available": true
}

// Delete menu item
DELETE /api/menus/item/{menuItemId}

// Disable menu item
PUT /api/menus/item/{menuItemId}/disable
```

---

## File Structure

```
frontend/src/
├── context/
│   └── AdminAuthContext.jsx          # Admin authentication context
├── services/
│   └── adminApi.js                   # Admin API service layer
├── components/
│   └── AdminProtectedRoute.jsx       # Route protection for admin
└── pages/
    └── admin/
        ├── AdminLogin.jsx            # Admin login page
        ├── AdminSignup.jsx           # Admin registration page
        └── AdminDashboard.jsx        # Main admin dashboard
```

---

## Security Features

1. **JWT Authentication**: Admin token stored separately from user token
2. **Protected Routes**: Dashboard requires authentication
3. **Auto Redirect**: Unauthorized access redirects to login
4. **Token Storage**: Uses `adminToken` and `admin` in localStorage
5. **Separate Context**: Admin auth is isolated from customer auth

---

## UI Features

### Design Elements
- **Purple Theme**: Distinct from customer (orange) and agent (blue) themes
- **Glassmorphism**: Modern glass-effect UI elements
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Modal Dialogs**: Clean popup forms for adding items
- **Toast Notifications**: Real-time feedback for actions
- **Loading States**: Spinners during API calls

### Icons Used
- `ShieldCheck`: Admin branding
- `Store`: Restaurant management
- `UtensilsCrossed`: Menu management
- `Plus`: Add actions
- `Trash2`: Delete actions
- `LogOut`: Logout action

---

## Testing the Admin Panel

### Test Scenario 1: Complete Flow

1. **Create Admin Account**
   ```
   Name: Pizza Palace Admin
   Email: admin@pizzapalace.com
   Phone: 1234567890
   Address: 123 Main St
   Password: admin123
   ```

2. **Add Restaurant**
   ```
   Name: Pizza Palace
   Address: 123 Main St, Downtown
   ```

3. **Add Menu Items**
   ```
   Item 1:
   - Name: Margherita Pizza
   - Price: 12.99
   - Available: Yes

   Item 2:
   - Name: Pepperoni Pizza
   - Price: 14.99
   - Available: Yes

   Item 3:
   - Name: Garlic Bread
   - Price: 5.99
   - Available: Yes
   ```

4. **Verify on Customer Side**
   - Go to `http://localhost:5173/restaurants`
   - You should see "Pizza Palace"
   - Click on it to see the menu items

### Test Scenario 2: Delete Operations

1. Delete a menu item
2. Verify it's removed from the list
3. Delete a restaurant
4. Verify it's removed from the grid

---

## Troubleshooting

### Issue: Can't login after signup
**Solution**: Check if the backend is running and the restaurant service is accessible

### Issue: Restaurants not showing
**Solution**: 
1. Check browser console for errors
2. Verify API Gateway is running on port 9090
3. Check if Restaurant Service is registered in Eureka

### Issue: Menu items not saving
**Solution**:
1. Ensure the restaurant ID is valid
2. Check if the menu service is running
3. Verify the price is a valid number

### Issue: Token expired
**Solution**: Logout and login again to get a fresh token

---

## Future Enhancements

Potential features to add:

1. **Order Management**: View and manage all orders
2. **Analytics Dashboard**: Sales reports, popular items
3. **User Management**: View and manage customers
4. **Delivery Agent Management**: Assign and track agents
5. **Restaurant Categories**: Organize restaurants by cuisine
6. **Menu Categories**: Group menu items (appetizers, mains, desserts)
7. **Image Upload**: Add photos for restaurants and menu items
8. **Bulk Operations**: Add multiple items at once
9. **Search & Filter**: Find restaurants and menu items quickly
10. **Edit Functionality**: Update existing restaurants and menus

---

## Notes

- Admin uses the same JWT authentication as customers
- Admin token is stored separately to avoid conflicts
- The admin panel reuses existing backend endpoints
- No separate admin backend service is required
- Admin can manage all restaurants, not just their own

---

**Last Updated**: February 24, 2026  
**Version**: 1.0.0
