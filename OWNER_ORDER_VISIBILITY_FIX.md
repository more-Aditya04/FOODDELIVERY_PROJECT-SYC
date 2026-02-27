# Owner Order Visibility Issue - Solution

## Problem
Restaurant owners cannot see orders placed by users for their restaurants.

## Root Cause
The backend doesn't have a proper owner-restaurant relationship implemented. The frontend is filtering orders based on `restaurantIds` stored in localStorage, but these IDs aren't being properly set during signup/login.

## Temporary Frontend Solution (Implemented)

### Changes Made:

1. **Updated `ownerApi.js`**:
   - Modified signup to create the first restaurant automatically
   - Restaurant ID is captured and returned in signup response

2. **Updated `OwnerAuthContext.jsx`**:
   - Added `syncRestaurantIds()` function to fetch all restaurants after login
   - For now, owners can see ALL restaurants (temporary workaround)
   - When owner adds a restaurant, its ID is added to their list

3. **How It Works Now**:
   - When owner signs up → First restaurant is created → ID is stored
   - When owner logs in → All restaurants are fetched → IDs are stored
   - When owner adds restaurant → New ID is added to their list
   - Orders are filtered by these restaurant IDs

## Current Workaround Behavior

**TEMPORARY**: Until backend implements owner-restaurant relationship:
- On first login, owner will see ALL restaurants in the system
- Owner can add new restaurants, and those will be tracked
- Orders from all restaurants will be visible

## Proper Backend Solution (Recommended)

To fix this properly, the backend needs these changes:

### 1. Database Schema Changes

#### Add Owner-Restaurant Relationship

**Option A: Add ownerId to Restaurant table**
```sql
ALTER TABLE restaurants 
ADD COLUMN owner_id BIGINT,
ADD FOREIGN KEY (owner_id) REFERENCES users(id);
```

**Option B: Create separate Owner table**
```sql
CREATE TABLE owners (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

ALTER TABLE restaurants 
ADD COLUMN owner_id BIGINT,
ADD FOREIGN KEY (owner_id) REFERENCES owners(id);
```

### 2. Backend API Changes

#### Restaurant Service

**RestaurantController.java**
```java
@GetMapping
public ResponseEntity<List<Restaurant>> getRestaurantsByOwner(
    @RequestHeader("Authorization") String token
) {
    Long ownerId = extractOwnerIdFromToken(token);
    List<Restaurant> restaurants = restaurantService.getByOwnerId(ownerId);
    return ResponseEntity.ok(restaurants);
}

@PostMapping
public ResponseEntity<Restaurant> createRestaurant(
    @RequestBody RestaurantDTO restaurantDTO,
    @RequestHeader("Authorization") String token
) {
    Long ownerId = extractOwnerIdFromToken(token);
    Restaurant restaurant = restaurantService.create(restaurantDTO, ownerId);
    return ResponseEntity.ok(restaurant);
}
```

**RestaurantService.java**
```java
public List<Restaurant> getByOwnerId(Long ownerId) {
    return restaurantRepository.findByOwnerId(ownerId);
}

public Restaurant create(RestaurantDTO dto, Long ownerId) {
    Restaurant restaurant = new Restaurant();
    restaurant.setName(dto.getName());
    restaurant.setAddress(dto.getAddress());
    restaurant.setOwnerId(ownerId);
    restaurant.setActive(true);
    return restaurantRepository.save(restaurant);
}
```

**RestaurantRepository.java**
```java
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    List<Restaurant> findByOwnerId(Long ownerId);
}
```

#### Order Service

**OrderController.java**
```java
@GetMapping
public ResponseEntity<List<Order>> getOrdersByOwner(
    @RequestHeader("Authorization") String token
) {
    Long ownerId = extractOwnerIdFromToken(token);
    List<Order> orders = orderService.getOrdersByOwnerId(ownerId);
    return ResponseEntity.ok(orders);
}
```

**OrderService.java**
```java
public List<Order> getOrdersByOwnerId(Long ownerId) {
    // Get all restaurants owned by this owner
    List<Long> restaurantIds = restaurantService.getRestaurantIdsByOwnerId(ownerId);
    
    // Get all orders for these restaurants
    return orderRepository.findByRestaurantIdIn(restaurantIds);
}
```

**OrderRepository.java**
```java
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByRestaurantIdIn(List<Long> restaurantIds);
}
```

#### Auth Service

**AuthController.java**
```java
@PostMapping("/signup")
public ResponseEntity<AuthResponse> signup(@RequestBody OwnerSignupRequest request) {
    // Create user account
    User user = userService.createUser(request);
    
    // Create owner record
    Owner owner = ownerService.createOwner(user.getId());
    
    // Create first restaurant if provided
    List<Long> restaurantIds = new ArrayList<>();
    if (request.getRestaurantName() != null) {
        Restaurant restaurant = restaurantService.create(
            new RestaurantDTO(request.getRestaurantName(), request.getRestaurantAddress()),
            owner.getId()
        );
        restaurantIds.add(restaurant.getId());
    }
    
    // Generate token
    String token = jwtService.generateToken(user);
    
    // Return response with restaurant IDs
    return ResponseEntity.ok(new AuthResponse(
        token,
        user.getId(),
        user.getFullName(),
        user.getEmail(),
        restaurantIds
    ));
}

@PostMapping("/login")
public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
    User user = authService.authenticate(request);
    Owner owner = ownerService.getByUserId(user.getId());
    
    // Get owner's restaurant IDs
    List<Long> restaurantIds = restaurantService.getRestaurantIdsByOwnerId(owner.getId());
    
    String token = jwtService.generateToken(user);
    
    return ResponseEntity.ok(new AuthResponse(
        token,
        user.getId(),
        user.getFullName(),
        user.getEmail(),
        restaurantIds
    ));
}
```

### 3. DTOs

**AuthResponse.java**
```java
public class AuthResponse {
    private String token;
    private Long userId;
    private String fullName;
    private String email;
    private List<Long> restaurantIds;
    
    // Constructor, getters, setters
}
```

**OwnerSignupRequest.java**
```java
public class OwnerSignupRequest {
    private String fullName;
    private String email;
    private String phone;
    private String password;
    private String restaurantName;
    private String restaurantAddress;
    
    // Getters, setters
}
```

## Testing After Backend Implementation

1. **Test Owner Signup**:
   ```
   POST /api/auth/signup
   {
     "fullName": "John Doe",
     "email": "john@restaurant.com",
     "phone": "1234567890",
     "password": "password123",
     "restaurantName": "John's Pizza",
     "restaurantAddress": "123 Main St"
   }
   
   Expected Response:
   {
     "token": "jwt_token_here",
     "userId": 1,
     "fullName": "John Doe",
     "email": "john@restaurant.com",
     "restaurantIds": [1]
   }
   ```

2. **Test Owner Login**:
   ```
   POST /api/auth/login
   {
     "emailOrPhone": "john@restaurant.com",
     "password": "password123"
   }
   
   Expected Response:
   {
     "token": "jwt_token_here",
     "userId": 1,
     "fullName": "John Doe",
     "email": "john@restaurant.com",
     "restaurantIds": [1, 2, 3]  // All restaurants owned by this owner
   }
   ```

3. **Test Get Restaurants**:
   ```
   GET /api/restaurants
   Headers: Authorization: Bearer {token}
   
   Expected: Only restaurants owned by this owner
   ```

4. **Test Get Orders**:
   ```
   GET /api/orders
   Headers: Authorization: Bearer {token}
   
   Expected: Only orders from owner's restaurants
   ```

## Migration Steps

1. **Backup Database**
2. **Run Schema Changes** (add owner_id column)
3. **Migrate Existing Data** (assign existing restaurants to owners)
4. **Deploy Backend Changes**
5. **Test Frontend** (should work automatically)

## Current Status

✅ Frontend is ready and will work once backend is updated
⚠️ Temporary workaround: Owners see all restaurants
❌ Backend needs owner-restaurant relationship implementation

## Quick Test

To verify the frontend is working:

1. Sign up as owner with restaurant info
2. Check browser console for restaurant ID
3. Check localStorage: `ownerRestaurantIds` should have array of IDs
4. Place an order as customer
5. Login as owner
6. Go to Orders tab
7. Should see the order (if restaurantId matches)

If orders aren't showing:
- Check browser console for errors
- Check localStorage `ownerRestaurantIds` value
- Check order's `restaurantId` matches one in the array
- Verify backend is returning orders with `restaurantId` field
