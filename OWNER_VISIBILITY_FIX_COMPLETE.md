# Complete Fix for Owner Visibility Issue

## Problem Summary
Restaurant owners cannot see:
1. Their restaurants (shows 0 restaurants)
2. Orders placed at their restaurants
3. Revenue from their restaurants

## Root Cause
The `owner_id` field in the `restaurant` table is NULL for all restaurants, so the system doesn't know which restaurants belong to which owner.

## Solution Overview
We need to:
1. Run database migration to add/populate `owner_id` column
2. Assign existing restaurants to owners
3. Update frontend to fetch orders by restaurant ID
4. Test the complete flow

---

## STEP 1: Run Database Migration

Open MySQL command line or MySQL Workbench and run:

```bash
mysql -u root -proot < FIX_OWNER_RESTAURANTS.sql
```

Or manually run these SQL commands:

```sql
USE fooddelivery;

-- Check current state
SELECT id, name, owner_id FROM restaurant;
SELECT id, full_name, email FROM users;

-- Add owner_id column if it doesn't exist
ALTER TABLE restaurant ADD COLUMN IF NOT EXISTS owner_id BIGINT AFTER is_active;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_restaurant_owner_id ON restaurant(owner_id);
```

---

## STEP 2: Assign Restaurants to Owners

You need to manually assign which restaurants belong to which owner.

### Find Your Owner IDs
```sql
SELECT id, full_name, email FROM users;
```

Example output:
```
+----+------------------+----------------------+
| id | full_name        | email                |
+----+------------------+----------------------+
|  1 | John Doe         | john@example.com     |
|  2 | Jane Smith       | jane@example.com     |
+----+------------------+----------------------+
```

### Find Your Restaurant IDs
```sql
SELECT id, name, address FROM restaurant;
```

Example output:
```
+----+------------------+---------------------------+
| id | name             | address                   |
+----+------------------+---------------------------+
|  1 | Pizza Palace     | 123 Main St               |
|  2 | Burger House     | 456 Oak Ave               |
|  3 | Sushi Bar        | 789 Pine Rd               |
+----+------------------+---------------------------+
```

### Assign Restaurants to Owners
```sql
-- Example: John (ID 1) owns Pizza Palace and Burger House
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);

-- Example: Jane (ID 2) owns Sushi Bar
UPDATE restaurant SET owner_id = 2 WHERE id = 3;

-- Verify the assignments
SELECT 
    r.id as restaurant_id,
    r.name as restaurant_name,
    r.owner_id,
    u.full_name as owner_name,
    u.email as owner_email
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id
ORDER BY r.owner_id, r.id;
```

---

## STEP 3: Update Frontend to Use Restaurant-Specific Order Endpoint

The backend already has an endpoint to get orders by restaurant ID: `/api/orders/restaurant/{restaurantId}`

We need to update the frontend to use this endpoint instead of filtering all orders client-side.


---

## STEP 4: Test the Complete Flow

### A. Login as Owner
1. Open the application: http://localhost:5173
2. Go to Restaurant Owner Portal
3. Login with your owner credentials

### B. Verify Restaurant Visibility
After login, you should see:
- Dashboard showing correct number of restaurants
- Restaurant names and addresses
- Correct statistics (orders, revenue)

### C. Verify Order Visibility
1. Go to the "Orders" tab
2. You should see only orders from YOUR restaurants
3. Orders should show the correct restaurant ID

### D. Test Order Confirmation
1. As a customer, place an order at one of your restaurants
2. Login as the owner
3. Go to Orders tab
4. You should see the new order with "PENDING" status
5. Click "Confirm Order"
6. Order status should change to "CONFIRMED"

---

## STEP 5: Troubleshooting

### Issue 1: "No restaurants showing"

**Check localStorage:**
```javascript
// Open browser console (F12) and run:
console.log('Owner:', localStorage.getItem('owner'));
console.log('Restaurant IDs:', localStorage.getItem('ownerRestaurantIds'));
```

**Expected output:**
```
Owner: {"id":1,"fullName":"John Doe","email":"john@example.com"}
Restaurant IDs: [1,2]
```

**If restaurant IDs are empty:**
1. Check database: `SELECT id, name, owner_id FROM restaurant WHERE owner_id = 1;`
2. If owner_id is NULL, run the assignment SQL
3. Logout and login again

### Issue 2: "Orders not showing"

**Check if orders have restaurantId:**
```sql
SELECT id, restaurant_id, customer_id, order_status FROM orders LIMIT 10;
```

**If restaurantId is NULL:**
- This is a data issue. Orders must have a restaurant_id
- When creating orders, ensure the frontend sends restaurantId

**Check browser console:**
```javascript
// Open browser console and check for errors
// Look for "FETCHING OWNER ORDERS" logs
```

### Issue 3: "Seeing other owners' restaurants/orders"

**This is a security issue. Check:**
1. Database: Verify owner_id is set correctly
2. Frontend: Check localStorage has correct restaurant IDs
3. Backend: Verify `/api/restaurants/owner/{ownerId}` endpoint works

**Test the endpoint:**
```bash
# Replace {token} with your actual token
# Replace {ownerId} with your owner ID
curl -H "Authorization: Bearer {token}" http://localhost:8080/api/restaurants/owner/{ownerId}
```

### Issue 4: "New restaurant not showing after creation"

**Check browser console:**
- Look for "RESTAURANT CREATED" log
- Check if restaurant ID was added to localStorage

**Manual fix:**
```javascript
// In browser console
const currentIds = JSON.parse(localStorage.getItem('ownerRestaurantIds') || '[]');
currentIds.push(NEW_RESTAURANT_ID); // Replace with actual ID
localStorage.setItem('ownerRestaurantIds', JSON.stringify(currentIds));
location.reload();
```

---

## STEP 6: Verify Everything Works

### Checklist:
- [ ] Database has owner_id column in restaurant table
- [ ] All restaurants have owner_id assigned
- [ ] Owner can login successfully
- [ ] Owner sees correct number of restaurants
- [ ] Owner sees restaurant names and details
- [ ] Owner sees only their restaurants (not others)
- [ ] Owner sees orders from their restaurants only
- [ ] Owner can confirm orders
- [ ] Owner sees correct revenue statistics
- [ ] Owner can add new restaurants
- [ ] New restaurants appear immediately
- [ ] Owner can add menu items
- [ ] Owner can disable/enable restaurants
- [ ] Owner can disable/enable menu items

---

## Quick Test Script

Run this in MySQL to verify everything:

```sql
USE fooddelivery;

-- Test 1: Check owner_id column exists
DESCRIBE restaurant;

-- Test 2: Check all restaurants have owners
SELECT 
    COUNT(*) as total_restaurants,
    COUNT(owner_id) as restaurants_with_owner,
    COUNT(*) - COUNT(owner_id) as restaurants_without_owner
FROM restaurant;

-- Test 3: Check owner-restaurant mapping
SELECT 
    u.id as owner_id,
    u.full_name,
    COUNT(r.id) as restaurant_count,
    GROUP_CONCAT(r.name) as restaurants
FROM users u
LEFT JOIN restaurant r ON u.id = r.owner_id
GROUP BY u.id, u.full_name;

-- Test 4: Check orders have restaurant_id
SELECT 
    COUNT(*) as total_orders,
    COUNT(restaurant_id) as orders_with_restaurant,
    COUNT(*) - COUNT(restaurant_id) as orders_without_restaurant
FROM orders;

-- Test 5: Check orders by owner
SELECT 
    u.id as owner_id,
    u.full_name as owner_name,
    COUNT(o.id) as total_orders,
    SUM(CASE WHEN o.payment_status = 'COMPLETED' THEN o.total_amount ELSE 0 END) as total_revenue
FROM users u
LEFT JOIN restaurant r ON u.id = r.owner_id
LEFT JOIN orders o ON r.id = o.restaurant_id
GROUP BY u.id, u.full_name;
```

---

## Summary of Changes Made

### Backend Changes:
✅ Restaurant entity already has `owner_id` field
✅ RestaurantController already has `/owner/{ownerId}` endpoint
✅ OrderController already has `/restaurant/{restaurantId}` endpoint

### Frontend Changes:
✅ Updated `OwnerAuthContext.jsx`:
  - `syncRestaurantIds()` now fetches from `/api/restaurants/owner/{ownerId}`
  - Uses owner ID from login/signup response
  - Properly stores restaurant IDs in localStorage

✅ Updated `ownerApi.js`:
  - `getOwnerOrders()` now uses `/api/orders/restaurant/{restaurantId}` for each restaurant
  - `create()` sends owner ID in `X-Owner-Id` header
  - Added debug logging

✅ Updated `OwnerDashboard.jsx`:
  - Refreshes orders after creating restaurant
  - Better debug logging

### Database Changes:
✅ Created `ASSIGN_RESTAURANTS_TO_OWNERS.sql` script
✅ Created `ASSIGN_RESTAURANTS.bat` helper script

---

## What You Need to Do Now

1. **Run the database assignment script:**
   ```bash
   ASSIGN_RESTAURANTS.bat
   ```

2. **Edit the SQL file to assign restaurants:**
   - Open `ASSIGN_RESTAURANTS_TO_OWNERS.sql`
   - Uncomment and modify the UPDATE statements
   - Run the batch file again

3. **Test the application:**
   - Logout if already logged in
   - Login as owner
   - Verify restaurants and orders show correctly

4. **If issues persist:**
   - Check browser console for errors
   - Check database assignments
   - Use the diagnostic tool: `DIAGNOSE_OWNER_ISSUE.html`

---

## Files Created/Modified

### New Files:
- `OWNER_VISIBILITY_FIX_COMPLETE.md` (this file)
- `ASSIGN_RESTAURANTS_TO_OWNERS.sql`
- `ASSIGN_RESTAURANTS.bat`

### Modified Files:
- `frontend/src/context/OwnerAuthContext.jsx`
- `frontend/src/services/ownerApi.js`
- `frontend/src/pages/owner/OwnerDashboard.jsx`

---

## Need More Help?

If you're still having issues:

1. Open `DIAGNOSE_OWNER_ISSUE.html` in your browser
2. Click all the diagnostic buttons
3. Copy the output
4. Share the output for further assistance

The diagnostic tool will show:
- Frontend state (localStorage)
- Backend API responses
- Database state (via SQL queries)
- Specific issues and fixes
