# Restaurant Owner System - Complete Implementation

## Architecture Overview

### Current System (Admin)
- Single admin manages all restaurants
- Admin sees all orders
- Admin confirms all orders

### New System (Restaurant Owner)
- Each restaurant has one owner
- Owner manages only their restaurant
- Owner sees only their restaurant's orders
- Owner confirms only their restaurant's orders

## Implementation Approach

Given the complexity, I recommend **TWO OPTIONS**:

### Option A: Quick Conversion (Recommended)
Convert existing admin system to owner system:
- Rename admin → owner
- Add restaurantId to owner context
- Filter all data by restaurantId
- **Pros**: Faster, uses existing code
- **Cons**: Loses multi-restaurant admin capability

### Option B: Parallel System
Keep admin, add separate owner system:
- Admin manages platform
- Owners manage individual restaurants
- **Pros**: More flexible, better separation
- **Cons**: More code, more complex

## Recommended: Option A (Quick Conversion)

### Step 1: Backend Changes

#### 1.1 Update Restaurant Entity
```java
@Entity
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String address;
    private boolean active;
    
    // NEW: Link to owner
    @Column(nullable = false)
    private Long ownerId;  // References user ID from user-service
    
    private String ownerEmail;  // For easy lookup
}
```

#### 1.2 Create Owner Signup Endpoint
```java
@PostMapping("/owner/signup")
public OwnerSignupResponse ownerSignup(@RequestBody OwnerSignupRequest request) {
    // 1. Create user in user-service
    // 2. Create restaurant with ownerId
    // 3. Return both user and restaurant info
}
```

#### 1.3 Update Order Filtering
```java
@GetMapping("/orders/restaurant/{restaurantId}")
public List<Order> getOrdersByRestaurant(@PathVariable Long restaurantId) {
    // Verify owner has access to this restaurant
    // Return orders for this restaurant only
}
```

### Step 2: Frontend Changes

#### 2.1 Rename Context
- `AdminAuthContext.jsx` → `OwnerAuthContext.jsx`
- Store `restaurantId` in context
- Store `restaurantName` in context

#### 2.2 Update API Service
- `adminApi.js` → `ownerApi.js`
- Add restaurantId to all requests
- Filter responses by restaurantId

#### 2.3 Update Dashboard
- Show single restaurant info (not list)
- Show only owner's restaurant orders
- Show only owner's restaurant revenue
- Remove "Add Restaurant" (owner already has one)

### Step 3: Routes Update
- `/admin/*` → `/owner/*`
- `/admin/login` → `/owner/login`
- `/admin/signup` → `/owner/signup`
- `/admin/dashboard` → `/owner/dashboard`

## Detailed Implementation

Due to the complexity and number of files to modify, I'll provide:

1. **Key file changes** with exact code
2. **Migration script** for existing data
3. **Testing checklist**

Would you like me to:
A) Implement the full conversion now (will take multiple steps)
B) Create detailed migration guide for you to implement
C) Implement a simplified version first for testing

Please confirm and I'll proceed with the implementation!
