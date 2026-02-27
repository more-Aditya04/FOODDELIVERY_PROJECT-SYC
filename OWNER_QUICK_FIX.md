# Quick Fix for Owner Visibility Issue

## Problem
Restaurant owners can't see their restaurants and orders.

## Root Cause
The `owner_id` field in the restaurant table is not set.

## Quick Fix (3 Steps)

### Step 1: Check Database
```bash
CHECK_OWNER_DATABASE.bat
```

This will show you:
- All users (owners)
- All restaurants
- Which restaurants have no owner

### Step 2: Assign Restaurants to Owners

Open MySQL and run:

```sql
USE fooddelivery;

-- See all users
SELECT id, full_name, email FROM users;

-- See all restaurants
SELECT id, name, address FROM restaurant;

-- Assign restaurants to owners (MODIFY THESE LINES)
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);  -- User 1 owns restaurants 1, 2
UPDATE restaurant SET owner_id = 2 WHERE id = 3;        -- User 2 owns restaurant 3

-- Verify
SELECT r.id, r.name, r.owner_id, u.full_name 
FROM restaurant r 
LEFT JOIN users u ON r.owner_id = u.id;
```

### Step 3: Logout and Login

1. Logout from owner dashboard
2. Login again
3. You should now see your restaurants and orders

## Alternative: Use the Script

```bash
# Run this to see current state
ASSIGN_RESTAURANTS.bat

# Edit ASSIGN_RESTAURANTS_TO_OWNERS.sql
# Uncomment and modify the UPDATE statements

# Run again to apply changes
ASSIGN_RESTAURANTS.bat
```

## Verify It Works

After logging in, you should see:
- ✅ Correct number of restaurants in dashboard
- ✅ Restaurant names and addresses
- ✅ Orders from your restaurants only
- ✅ Correct revenue statistics

## Still Not Working?

Open browser console (F12) and check:

```javascript
// Should show your owner info
console.log(localStorage.getItem('owner'));

// Should show your restaurant IDs
console.log(localStorage.getItem('ownerRestaurantIds'));
```

If restaurant IDs are empty:
1. Check database: `SELECT id, name, owner_id FROM restaurant WHERE owner_id = YOUR_USER_ID;`
2. If owner_id is NULL, go back to Step 2
3. If owner_id is set, logout and login again

## Need More Help?

Open `DIAGNOSE_OWNER_ISSUE.html` in your browser for detailed diagnostics.

Read `OWNER_VISIBILITY_FIX_COMPLETE.md` for comprehensive guide.
