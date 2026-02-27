# Complete Fix Guide - Owner Can't See Restaurants & Orders

## Problem Summary
1. Restaurant owners can't see their restaurants
2. Restaurant owners can't see orders
3. Dashboard shows 0 restaurants

## Root Cause
The `owner_id` field in the `restaurant` table is not set, so the system doesn't know which restaurants belong to which owner.

## Complete Fix - Step by Step

### Step 1: Diagnose the Issue

Open `DIAGNOSE_OWNER_ISSUE.html` in your browser:
1. Click "Check Frontend" - See if restaurant IDs are stored
2. Click "Check Backend" - See if APIs are working
3. Check the results

**Expected Issues:**
- Restaurant IDs array is empty
- Restaurants don't have owner_id set

### Step 2: Run Database Migration

**Option A: Using SQL Script**
```bash
mysql -u root -proot < FIX_OWNER_RESTAURANTS.sql
```

**Option B: Manual SQL**
```sql
USE fooddelivery;

-- Add owner_id column
ALTER TABLE restaurant ADD COLUMN owner_id BIGINT AFTER is_active;

-- Create index
CREATE INDEX idx_restaurant_owner_id ON restaurant(owner_id);

-- Check current data
SELECT id, name, owner_id FROM restaurant;
SELECT id, full_name, email FROM users;
```

### Step 3: Assign Restaurants to Owners

You need to manually assign which restaurants belong to which owner.

**Find your user IDs:**
```sql
SELECT id, full_name, email FROM users;
```

**Find your restaurant IDs:**
```sql
SELECT id, name FROM restaurant;
```

**Assign restaurants to owners:**
```sql
-- Example: User with ID 1 owns restaurants 1 and 2
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);

-- Example: User with ID 2 owns restaurants 3 and 4
UPDATE restaurant SET owner_id = 2 WHERE id IN (3, 4);

-- Verify
SELECT r.id, r.name, r.owner_id, u.full_name as owner_name
FROM restaurant r
LEFT JOIN users u ON r.owner_id = u.id;
```

### Step 4: Update Frontend

**Option A: Logout and Login Again**
1. Logout from owner dashboard
2. Login again
3. The system should fetch restaurant IDs from backend

**Option B: Manual Fix (Temporary)**
1. Open browser console (F12)
2. Run this command (replace IDs with your restaurant IDs):
```javascript
// If you're user ID 1 and own restaurants 1 and 2:
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1, 2]));
location.reload();
```

### Step 5: Verify the Fix

1. **Check Database:**
```sql
SELECT 
    u.id as owner_id,
    u.full_name,
    GROUP_CONCAT(r.id) as restaurant_ids,
    COUNT(r.id) as restaurant_count
FROM users u
LEFT JOIN restaurant r ON u.id = r.owner_id
GROUP BY u.id, u.full_name;
```

2. **Check Frontend:**
- Open `DIAGNOSE_OWNER_ISSUE.html`
- Click "Check Frontend"
- Should show restaurant IDs

3. **Check Dashboard:**
- Login as owner
- Should see your restaurants
- Should see correct count

### Step 6: Test Order Visibility

1. **Place an order as customer:**
   - Login as customer
   - Order from restaurant ID 1
   - Complete the order

2. **Check as owner:**
   - Login as owner who owns restaurant ID 1
   - Go to Orders tab
   - Should see the order

## Quick Fix Commands

### If you just want to test quickly:

**1. Assign all restaurants to first user:**
```sql
USE fooddelivery;
UPDATE restaurant SET owner_id = (SELECT MIN(id) FROM users);
```

**2. Set restaurant IDs in browser:**
```javascript
// Get all restaurant IDs
fetch('/api/restaurants')
  .then(r => r.json())
  .then(restaurants => {
    const ids = restaurants.map(r => r.id);
    localStorage.setItem('ownerRestaurantIds', JSON.stringify(ids));
    console.log('Set restaurant IDs:', ids);
    location.reload();
  });
```

## Common Issues and Solutions

### Issue 1: "No restaurants showing"
**Cause:** `ownerRestaurantIds` is empty
**Fix:** 
```javascript
// In browser console
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1, 2, 3]));
location.reload();
```

### Issue 2: "Orders not showing"
**Cause:** Orders don't have `restaurantId` field
**Fix:** Check order structure:
```javascript
fetch('/api/orders')
  .then(r => r.json())
  .then(orders => console.log('Orders:', orders));
```

### Issue 3: "owner_id column doesn't exist"
**Cause:** Migration not run
**Fix:** Run `FIX_OWNER_RESTAURANTS.sql`

### Issue 4: "All restaurants showing for all owners"
**Cause:** All restaurants have same owner_id
**Fix:** Update owner_id correctly:
```sql
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);
UPDATE restaurant SET owner_id = 2 WHERE id IN (3, 4);
```

## Testing Checklist

- [ ] Database has owner_id column
- [ ] Restaurants have owner_id set
- [ ] Owner can login
- [ ] localStorage has ownerRestaurantIds
- [ ] Dashboard shows correct restaurant count
- [ ] Dashboard shows restaurant names
- [ ] Can see orders from owned restaurants
- [ ] Cannot see orders from other restaurants
- [ ] Revenue calculated correctly

## Detailed Testing Steps

### Test 1: Single Owner
```sql
-- Setup
UPDATE restaurant SET owner_id = 1 WHERE id = 1;
```
```javascript
// Frontend
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1]));
location.reload();
```
**Expected:** See 1 restaurant, orders from restaurant 1 only

### Test 2: Multiple Restaurants
```sql
-- Setup
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);
```
```javascript
// Frontend
localStorage.setItem('ownerRestaurantIds', JSON.stringify([1, 2]));
location.reload();
```
**Expected:** See 2 restaurants, orders from both

### Test 3: Multiple Owners
```sql
-- Setup
UPDATE restaurant SET owner_id = 1 WHERE id IN (1, 2);
UPDATE restaurant SET owner_id = 2 WHERE id IN (3, 4);
```
**Expected:** Owner 1 sees restaurants 1,2. Owner 2 sees restaurants 3,4.

## Files to Use

1. **DIAGNOSE_OWNER_ISSUE.html** - Diagnostic tool
2. **FIX_OWNER_RESTAURANTS.sql** - Database fix script
3. **CLEAR_OWNER_DATA.html** - Clear wrong data
4. **This file** - Complete guide

## Need Help?

Run the diagnostic tool first:
1. Open `DIAGNOSE_OWNER_ISSUE.html`
2. Click all check buttons
3. Copy the results
4. Follow the fix suggestions

## Summary

The fix requires:
1. ✅ Add `owner_id` column to restaurant table
2. ✅ Assign restaurants to owners in database
3. ✅ Store restaurant IDs in localStorage
4. ✅ Verify filtering works

Once these steps are complete, owners will see only their restaurants and orders.
