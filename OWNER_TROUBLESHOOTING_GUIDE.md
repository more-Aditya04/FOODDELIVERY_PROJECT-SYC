# Restaurant Owner - Order Visibility Troubleshooting

## Issue: Owner Cannot See Orders

If a restaurant owner cannot see orders placed by users, follow these steps:

## Step 1: Check Browser Console

1. Open the owner dashboard
2. Press `F12` to open Developer Tools
3. Go to the "Console" tab
4. Look for these debug messages:

```
=== OWNER DASHBOARD DEBUG ===
Owner Restaurant IDs: [1, 2, 3]
Stored Restaurant IDs: "[1,2,3]"

=== ORDERS DEBUG ===
Total orders fetched: 5
Orders: [{...}, {...}]
Restaurant IDs to filter by: [1, 2, 3]
```

## Step 2: Verify Restaurant IDs

### Check localStorage:
1. In Developer Tools, go to "Application" tab (Chrome) or "Storage" tab (Firefox)
2. Click on "Local Storage" → your domain
3. Find `ownerRestaurantIds`
4. It should show: `[1,2,3]` (array of numbers)

### If it shows `[]` (empty array):
This is the problem! The owner has no restaurants assigned.

**Solution:**
```javascript
// In browser console, run:
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1, 2, 3]));
// Replace [1, 2, 3] with actual restaurant IDs
// Then refresh the page
```

## Step 3: Check Order Data

In the console, look at the orders array. Each order should have:
```javascript
{
  id: 123,
  restaurantId: 1,  // ← This is critical!
  customerId: 456,
  orderStatus: "PENDING",
  paymentStatus: "PENDING",
  totalAmount: 25.50,
  items: [...]
}
```

**If `restaurantId` is missing or null:**
- The backend isn't sending restaurant IDs with orders
- Orders cannot be filtered by restaurant
- Backend needs to be fixed

## Step 4: Manual Testing

### Test 1: Check if orders exist
```javascript
// In browser console:
fetch('/api/orders', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('ownerToken')
  }
})
.then(r => r.json())
.then(orders => {
  console.log('All orders:', orders);
  console.log('Orders with restaurantId:', orders.filter(o => o.restaurantId));
});
```

### Test 2: Check restaurant IDs match
```javascript
// In browser console:
const ownerRestaurantIds = JSON.parse(localStorage.getItem('ownerRestaurantIds'));
fetch('/api/orders', {
  headers: {
    'Authorization': 'Bearer ' + localStorage.getItem('ownerToken')
  }
})
.then(r => r.json())
.then(orders => {
  const matchingOrders = orders.filter(o => ownerRestaurantIds.includes(o.restaurantId));
  console.log('Owner restaurant IDs:', ownerRestaurantIds);
  console.log('Matching orders:', matchingOrders);
});
```

## Step 5: Quick Fixes

### Fix 1: Set All Restaurants (Temporary)
If you want the owner to see ALL restaurants temporarily:

```javascript
// In browser console:
fetch('/api/restaurants')
  .then(r => r.json())
  .then(restaurants => {
    const allIds = restaurants.map(r => r.id);
    localStorage.setItem('ownerRestaurantIds', JSON.stringify(allIds));
    console.log('Set restaurant IDs:', allIds);
    location.reload();
  });
```

### Fix 2: Set Specific Restaurant IDs
If you know which restaurants belong to the owner:

```javascript
// In browser console:
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1, 2, 3]));
location.reload();
```

### Fix 3: Clear and Re-login
```javascript
// In browser console:
localStorage.clear();
// Then login again
```

## Step 6: Backend Verification

### Check if backend returns restaurantId in orders:

```bash
# Using curl or Postman
GET http://localhost:8080/api/orders
Authorization: Bearer YOUR_TOKEN

# Response should include restaurantId:
[
  {
    "id": 1,
    "restaurantId": 1,  ← Must be present!
    "customerId": 2,
    ...
  }
]
```

### Check if backend returns restaurantIds in login:

```bash
POST http://localhost:8080/api/auth/login
{
  "emailOrPhone": "owner@example.com",
  "password": "password"
}

# Response should include restaurantIds:
{
  "token": "...",
  "userId": 1,
  "fullName": "Owner Name",
  "restaurantIds": [1, 2, 3]  ← Should be present!
}
```

## Common Issues and Solutions

### Issue 1: Empty restaurantIds array
**Symptom:** `ownerRestaurantIds` is `[]`
**Cause:** Backend doesn't return restaurant IDs on login
**Solution:** 
- Implement backend changes (see OWNER_ORDER_VISIBILITY_FIX.md)
- OR manually set IDs using Fix 1 or Fix 2 above

### Issue 2: Orders don't have restaurantId
**Symptom:** Orders show but `restaurantId` is null/undefined
**Cause:** Backend Order entity doesn't include restaurantId
**Solution:** 
- Add restaurantId field to Order entity
- Update order creation to include restaurantId
- Update order API responses to include restaurantId

### Issue 3: Owner sees no restaurants
**Symptom:** "No restaurants yet" message
**Cause:** Restaurant filtering is too strict
**Solution:**
- Check if restaurants exist in database
- Verify owner has restaurant IDs in localStorage
- Use Fix 1 to set all restaurant IDs temporarily

### Issue 4: Owner sees all orders from all restaurants
**Symptom:** Orders from other restaurants are visible
**Cause:** `ownerRestaurantIds` contains all restaurant IDs
**Solution:**
- This is the current temporary behavior
- Implement proper backend owner-restaurant relationship
- See OWNER_ORDER_VISIBILITY_FIX.md for backend changes

## Expected Behavior

### After Proper Implementation:

1. **Owner Signup:**
   - Creates owner account
   - Creates first restaurant
   - Restaurant ID is stored in `ownerRestaurantIds`
   - Owner sees only their restaurant

2. **Owner Login:**
   - Backend returns list of restaurant IDs owned by this owner
   - Frontend stores IDs in localStorage
   - Owner sees only their restaurants

3. **View Orders:**
   - Frontend fetches all orders
   - Filters to show only orders where `order.restaurantId` is in `ownerRestaurantIds`
   - Owner sees only orders from their restaurants

4. **Add Restaurant:**
   - Owner creates new restaurant
   - New restaurant ID is added to `ownerRestaurantIds`
   - Owner can now see orders from new restaurant too

## Debug Checklist

- [ ] Browser console shows restaurant IDs
- [ ] localStorage has `ownerRestaurantIds` with values
- [ ] Orders have `restaurantId` field
- [ ] Restaurant IDs match between owner and orders
- [ ] Backend returns restaurantIds on login
- [ ] Backend includes restaurantId in order responses
- [ ] No JavaScript errors in console
- [ ] Network tab shows successful API calls

## Need More Help?

1. Check browser console for errors
2. Check network tab for API responses
3. Verify backend is running
4. Check database for orders and restaurants
5. Review OWNER_ORDER_VISIBILITY_FIX.md for backend implementation

## Quick Test Script

Run this in browser console to diagnose the issue:

```javascript
console.log('=== DIAGNOSTIC REPORT ===');
console.log('1. Owner Token:', localStorage.getItem('ownerToken') ? 'Present' : 'Missing');
console.log('2. Owner Data:', localStorage.getItem('owner'));
console.log('3. Restaurant IDs:', localStorage.getItem('ownerRestaurantIds'));

fetch('/api/restaurants', {
  headers: { 'Authorization': 'Bearer ' + localStorage.getItem('ownerToken') }
})
.then(r => r.json())
.then(restaurants => {
  console.log('4. Total Restaurants:', restaurants.length);
  console.log('   Restaurant IDs:', restaurants.map(r => r.id));
  
  return fetch('/api/orders', {
    headers: { 'Authorization': 'Bearer ' + localStorage.getItem('ownerToken') }
  });
})
.then(r => r.json())
.then(orders => {
  console.log('5. Total Orders:', orders.length);
  console.log('   Orders with restaurantId:', orders.filter(o => o.restaurantId).length);
  console.log('   Sample order:', orders[0]);
  
  const ownerIds = JSON.parse(localStorage.getItem('ownerRestaurantIds') || '[]');
  const matchingOrders = orders.filter(o => ownerIds.includes(o.restaurantId));
  console.log('6. Matching Orders:', matchingOrders.length);
  console.log('=== END DIAGNOSTIC ===');
})
.catch(err => console.error('Error:', err));
```
