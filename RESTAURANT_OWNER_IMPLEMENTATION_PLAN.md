# Restaurant Owner System - Implementation Plan

## Overview
Replace admin system with restaurant owner system where each restaurant has an owner who can only manage their own restaurant.

## Key Changes

### 1. Backend Changes Needed
- Add `ownerId` field to Restaurant entity
- Create RestaurantOwner authentication endpoints
- Add owner-based authorization filters
- Modify order endpoints to filter by restaurant
- Add owner registration with restaurant creation

### 2. Frontend Changes Needed
- Rename admin routes to owner routes
- Update AdminAuthContext to OwnerAuthContext
- Modify dashboard to show only owner's restaurant
- Filter orders by owner's restaurant
- Update analytics to show only owner's data

## Implementation Steps

### Phase 1: Backend
1. Update Restaurant entity with ownerId
2. Create owner signup endpoint (creates user + restaurant)
3. Add owner login endpoint
4. Add authorization checks for owner-specific operations
5. Filter orders by restaurantId for owner

### Phase 2: Frontend
1. Rename admin components to owner components
2. Update authentication context
3. Modify dashboard to be restaurant-specific
4. Update order management for single restaurant
5. Update analytics for single restaurant

### Phase 3: Testing
1. Test owner signup with restaurant creation
2. Test owner can only see their restaurant
3. Test owner can only see their orders
4. Test order confirmation workflow
5. Test analytics calculations

## Database Schema Changes

### Restaurant Table
```sql
ALTER TABLE restaurants ADD COLUMN owner_id BIGINT;
ALTER TABLE restaurants ADD CONSTRAINT fk_owner 
  FOREIGN KEY (owner_id) REFERENCES users(id);
```

### User Table (Already exists)
- Will use existing user table for owner authentication
- Owner is just a user with role "RESTAURANT_OWNER"

## API Endpoints

### Owner Authentication
- POST /api/owner/signup - Create owner + restaurant
- POST /api/owner/login - Owner login

### Restaurant Management (Owner-specific)
- GET /api/owner/restaurant - Get owner's restaurant
- PUT /api/owner/restaurant - Update owner's restaurant
- PUT /api/owner/restaurant/disable - Disable own restaurant
- PUT /api/owner/restaurant/enable - Enable own restaurant

### Menu Management (Owner-specific)
- GET /api/owner/menus - Get owner's restaurant menus
- POST /api/owner/menus - Add menu item
- PUT /api/owner/menus/{id}/disable - Disable menu item
- PUT /api/owner/menus/{id}/enable - Enable menu item
- DELETE /api/owner/menus/{id} - Delete menu item

### Order Management (Owner-specific)
- GET /api/owner/orders - Get orders for owner's restaurant
- PUT /api/owner/orders/{id}/confirm - Confirm order
- PUT /api/owner/orders/{id}/cancel - Cancel order

### Analytics (Owner-specific)
- GET /api/owner/analytics - Get owner's restaurant analytics

## Security
- JWT token contains ownerId and restaurantId
- All endpoints validate owner owns the restaurant
- Orders filtered by restaurantId automatically
- No cross-restaurant data access

## User Flow

### Owner Signup
1. Owner fills signup form (name, email, phone, password)
2. Owner provides restaurant details (name, address)
3. System creates user account
4. System creates restaurant linked to user
5. Owner redirected to dashboard

### Owner Login
1. Owner enters email/password
2. System validates credentials
3. System fetches owner's restaurant
4. Token includes restaurantId
5. Owner redirected to dashboard

### Order Confirmation
1. Customer places order at owner's restaurant
2. Order appears in owner's dashboard
3. Owner clicks "Confirm Order"
4. Order status changes to CONFIRMED
5. Customer can now make payment

### Dashboard View
- Shows only owner's restaurant details
- Shows only orders for owner's restaurant
- Shows analytics for owner's restaurant only
- Cannot see other restaurants' data

## Migration from Admin to Owner

### For Existing Restaurants
1. Create owner accounts for existing restaurants
2. Link restaurants to owners via owner_id
3. Migrate admin functionality to owner functionality

### For New Restaurants
1. Owner signs up with restaurant details
2. Restaurant automatically created and linked
3. Owner can immediately start managing

## Benefits
- Better security (owners can't see other restaurants)
- Scalable (each restaurant independent)
- Clear ownership model
- Simplified permissions
- Better user experience for restaurant owners
