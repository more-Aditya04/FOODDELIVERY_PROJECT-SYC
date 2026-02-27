# Fix Owner Restaurant IDs Issue

## Problem
New restaurant owners are seeing orders and revenue from OTHER owners' restaurants because `ownerRestaurantIds` contains all restaurant IDs instead of just their own.

## Root Cause
The temporary workaround in `syncRestaurantIds` was setting ALL restaurant IDs when no IDs were stored.

## Solution Applied
I've fixed the code to:
1. Only use stored restaurant IDs
2. Never default to all restaurants
3. Properly set owner ID when creating restaurants

## Immediate Fix (For Current Session)

If you're currently logged in and seeing wrong data:

### Step 1: Open Browser Console (F12)

### Step 2: Check Current Restaurant IDs
```javascript
console.log('Current IDs:', localStorage.getItem('ownerRestaurantIds'));
```

### Step 3: Clear Wrong IDs
```javascript
// Clear the wrong restaurant IDs
localStorage.removeItem('ownerRestaurantIds');
localStorage.removeItem('ownerToken');
localStorage.removeItem('owner');

// Reload the page
location.reload();
```

### Step 4: Sign Up Again
- Go to owner signup page
- Create a new owner account with restaurant
- Check console for: "Restaurant created with ID: X"
- Verify localStorage has only that restaurant ID

## Verify Fix

### Check Restaurant IDs After Signup
```javascript
// In browser console after signup
const ids = JSON.parse(localStorage.getItem('ownerRestaurantIds'));
console.log('My restaurant IDs:', ids);
// Should show: [X] where X is your restaurant ID
```

### Check Orders
```javascript
// In browser console on dashboard
fetch('/api/orders', {
  headers: { 'Authorization': 'Bearer ' + localStorage.getItem('ownerToken') }
})
.then(r => r.json())
.then(orders => {
  const myRestaurantIds = JSON.parse(localStorage.getItem('ownerRestaurantIds'));
  const myOrders = orders.filter(o => myRestaurantIds.includes(o.restaurantId));
  console.log('Total orders in system:', orders.length);
  console.log('My orders:', myOrders.length);
  console.log('My restaurant IDs:', myRestaurantIds);
});
```

## Database Fix (If Needed)

If existing restaurants don't have owner_id set:

```sql
USE fooddelivery;

-- Check current state
SELECT id, name, owner_id FROM restaurant;

-- Set owner_id for specific restaurants
-- Replace 1 with actual user ID, and (1,2,3) with restaurant IDs
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2, 3);
UPDATE restaurant SET owner_id = 2 WHERE id IN (4, 5);

-- Verify
SELECT id, name, owner_id FROM restaurant;
```

## Testing Steps

### Test 1: Create First Owner
1. Clear localStorage
2. Sign up as Owner 1 with restaurant "Pizza Place"
3. Check console: Should see restaurant ID
4. Check localStorage: `ownerRestaurantIds` should have [X]
5. Dashboard should show: 0 orders, $0 revenue

### Test 2: Create Second Owner
1. Logout
2. Sign up as Owner 2 with restaurant "Burger Joint"
3. Check console: Should see different restaurant ID
4. Check localStorage: `ownerRestaurantIds` should have [Y]
5. Dashboard should show: 0 orders, $0 revenue

### Test 3: Place Order
1. Logout from owner
2. Login as customer
3. Place order at "Pizza Place"
4. Logout and login as Owner 1
5. Should see: 1 order
6. Logout and login as Owner 2
7. Should see: 0 orders (not Owner 1's order)

## Debug Commands

### Check What's in localStorage
```javascript
console.log('Owner:', localStorage.getItem('owner'));
console.log('Token:', localStorage.getItem('ownerToken'));
console.log('Restaurant IDs:', localStorage.getItem('ownerRestaurantIds'));
```

### Check Restaurant Ownership in Database
```sql
SELECT 
    r.id,
    r.name,
    r.owner_id,
    u.full_name as owner_name,
    u.email as owner_email
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id
ORDER BY r.owner_id;
```

### Check Orders by Restaurant
```sql
SELECT 
    o.id as order_id,
    o.restaurant_id,
    r.name as restaurant_name,
    r.owner_id,
    o.total_amount,
    o.order_status
FROM orders o
JOIN restaurant r ON o.restaurant_id = r.id
ORDER BY r.owner_id, o.id;
```

## Expected Behavior After Fix

### New Owner Signup
```
1. Owner signs up with restaurant info
2. Backend creates user (id: 5)
3. Backend creates restaurant with owner_id: 5 (id: 10)
4. Frontend stores: ownerRestaurantIds: [10]
5. Dashboard shows: 0 orders, $0 revenue
```

### Owner Login
```
1. Owner logs in
2. Backend should return restaurantIds: [10]
3. Frontend stores: ownerRestaurantIds: [10]
4. Dashboard fetches orders
5. Filters to show only orders where restaurantId = 10
6. Shows correct order count and revenue
```

### Add Restaurant
```
1. Owner clicks "Add Restaurant"
2. Creates "New Restaurant"
3. Backend creates with owner_id: 5 (id: 11)
4. Frontend adds to array: ownerRestaurantIds: [10, 11]
5. Dashboard now shows orders from both restaurants
```

## Common Issues

### Issue: Still seeing all orders
**Cause:** localStorage has wrong IDs
**Fix:** Clear localStorage and login again

### Issue: No restaurants showing
**Cause:** ownerRestaurantIds is empty
**Fix:** Check if restaurant was created with owner_id

### Issue: Restaurant created without owner_id
**Cause:** Backend not receiving X-Owner-Id header
**Fix:** Check backend logs, verify header is sent

## Verification Checklist

After applying the fix:

- [ ] Clear browser localStorage
- [ ] Sign up new owner with restaurant
- [ ] Check console for restaurant ID
- [ ] Verify localStorage has only that ID
- [ ] Dashboard shows 0 orders, $0 revenue
- [ ] Create second owner
- [ ] Verify second owner sees different data
- [ ] Place order as customer
- [ ] Verify only correct owner sees the order

## Files Modified

- `frontend/src/context/OwnerAuthContext.jsx` - Fixed syncRestaurantIds
- `frontend/src/services/ownerApi.js` - Added ownerId to restaurant creation

## Next Steps

1. Clear your browser localStorage
2. Sign up as a new owner
3. Verify you see 0 orders and $0 revenue
4. Test by placing an order
5. Verify the order appears correctly

The fix is now in place. You just need to clear localStorage and sign up again to see the correct behavior.
